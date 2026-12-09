package service

import (
	"fmt"
	"slices"
	"testing"
	"timone/internal/model"
)

func inventoryPod(name, namespace, uid string) model.Object {
	return model.Object{
		"kind":     "Pod",
		"metadata": map[string]any{"name": name, "namespace": namespace, "uid": uid},
		"status":   map[string]any{"phase": "Running"},
	}
}

func TestInventoryPageKeepsStableOrderAndFullMatchCount(t *testing.T) {
	objects := []model.Object{
		inventoryPod("zeta", "production", "zeta"),
		inventoryPod("alpha", "production", "first"),
		inventoryPod("ignored", "staging", "ignored"),
		inventoryPod("alpha", "production", "second"),
		inventoryPod("bravo", "production", "bravo"),
	}
	for _, tc := range []struct {
		desc bool
		want []string
	}{
		{false, []string{"second", "bravo"}},
		{true, []string{"bravo", "first"}},
	} {
		page := resourcePage(objects, true, Query{
			Sort: "name", Search: "PRODUCTION POD", Phase: "Running",
			Desc: tc.desc, Offset: 1, Limit: 2,
		}, model.Summarize)
		got := []string{}
		for _, resource := range page.Items {
			got = append(got, model.Str(resource.Object, "metadata", "uid"))
		}
		if page.Total != 4 || !page.Truncated || !slices.Equal(got, tc.want) {
			t.Fatalf("desc=%v: got %v, page metadata %+v, want %v", tc.desc, got, page, tc.want)
		}
	}
	page := resourcePage(objects, false, Query{Offset: 5000, Limit: 25}, model.Summarize)
	if page.Total != 5 || page.Items == nil || len(page.Items) != 0 {
		t.Fatalf("expected an empty page with a full total, got %+v", page)
	}
}

func BenchmarkInventoryPage5000(b *testing.B) {
	objects := make([]model.Object, 5000)
	for i := range objects {
		objects[i] = inventoryPod(fmt.Sprintf("worker-%04d", len(objects)-i), fmt.Sprintf("team-%d", i%10), "")
	}
	b.ReportAllocs()
	for b.Loop() {
		resourcePage(objects, false, Query{Sort: "name", Limit: 25}, model.Summarize)
	}
}
