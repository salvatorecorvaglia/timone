package service

import (
	"container/heap"
	"slices"
	"strings"
	"timone/internal/model"
)

func resourcePage(objects []model.Object, truncated bool, q Query, summarize func(model.Object) model.Resource) model.Page {
	compare := func(a, b *inventoryItem) int {
		cmp := strings.Compare(a.Name, b.Name)
		switch q.Sort {
		case "namespace":
			cmp = strings.Compare(a.Namespace, b.Namespace)
		case "status":
			cmp = strings.Compare(a.Health, b.Health)
		case "createdAt":
			cmp = strings.Compare(a.CreatedAt, b.CreatedAt)
		case "restarts":
			cmp = 0
			if a.Restarts < b.Restarts {
				cmp = -1
			} else if a.Restarts > b.Restarts {
				cmp = 1
			}
		}
		if cmp == 0 {
			cmp = strings.Compare(a.ID, b.ID)
		}
		if q.Desc {
			cmp = -cmp
		}
		if cmp == 0 {
			return a.position - b.position
		}
		return cmp
	}

	// Keep the worst retained item at the root and count every match.
	capacity := min(len(objects), q.Offset+q.Limit)
	items := inventoryHeap{items: make([]inventoryItem, 0, capacity), compare: compare}
	total := 0
	needle := strings.ToLower(q.Search)
	for position, o := range objects {
		if needle != "" {
			identity := model.Str(o, "metadata", "name") + " " + model.Str(o, "metadata", "namespace") + " " + model.Str(o, "kind")
			if !strings.Contains(strings.ToLower(identity), needle) {
				continue
			}
		}
		r := summarize(o)
		if q.Status != "" && q.Status != r.Health {
			continue
		}
		if q.Phase != "" && q.Phase != r.Status {
			continue
		}
		total++
		item := inventoryItem{Resource: r, position: position}
		if len(items.items) < capacity {
			items.items = append(items.items, item)
			if len(items.items) == capacity && capacity < len(objects) {
				heap.Init(&items)
			}
		} else if capacity > 0 && compare(&item, &items.items[0]) < 0 {
			items.items[0] = item
			heap.Fix(&items, 0)
		}
	}
	slices.SortFunc(items.items, func(a, b inventoryItem) int { return compare(&a, &b) })
	start := min(q.Offset, len(items.items))
	page := make([]model.Resource, len(items.items)-start)
	for i, item := range items.items[start:] {
		page[i] = item.Resource
	}
	return model.Page{Items: page, Total: total, Limit: q.Limit, Offset: q.Offset, Truncated: truncated}
}

type inventoryItem struct {
	model.Resource
	position int
}

type inventoryHeap struct {
	items   []inventoryItem
	compare func(*inventoryItem, *inventoryItem) int
}

func (h inventoryHeap) Len() int           { return len(h.items) }
func (h inventoryHeap) Less(i, j int) bool { return h.compare(&h.items[i], &h.items[j]) > 0 }
func (h inventoryHeap) Swap(i, j int)      { h.items[i], h.items[j] = h.items[j], h.items[i] }
func (h *inventoryHeap) Push(item any)     { h.items = append(h.items, item.(inventoryItem)) }
func (h *inventoryHeap) Pop() any {
	item := h.items[len(h.items)-1]
	h.items = h.items[:len(h.items)-1]
	return item
}
