package provider

import (
	"fmt"
	"net/url"
	"os"
	"path/filepath"
	"time"

	"k8s.io/client-go/rest"
	"k8s.io/client-go/tools/clientcmd"
	clientcmdapi "k8s.io/client-go/tools/clientcmd/api"

	"timone/internal/config"
	"timone/web"
)

func loadKubernetesConfig(c config.Config) (*rest.Config, string, string, string, error) {
	var cfg *rest.Config
	var e error
	name, ns, auth := "in-cluster", c.Namespace, "service-account"
	if c.Mode == "incluster" {
		cfg, e = rest.InClusterConfig()
		if e != nil {
			return nil, "", "", "", fmt.Errorf("cannot load in-cluster ServiceAccount credentials")
		}
	} else {
		rules := clientcmd.NewDefaultClientConfigLoadingRules()
		if c.Kubeconfig != "" {
			rules.Precedence = filepath.SplitList(c.Kubeconfig)
			rules.ExplicitPath = ""
		}
		loader := clientcmd.NewNonInteractiveDeferredLoadingClientConfig(rules, &clientcmd.ConfigOverrides{CurrentContext: c.Context})
		raw, err := loader.RawConfig()
		if err != nil {
			return nil, "", "", "", fmt.Errorf("cannot load kubeconfig files; check paths and YAML syntax")
		}
		name = c.Context
		if name == "" {
			name = raw.CurrentContext
		}
		selected, exists := raw.Contexts[name]
		if !exists {
			if len(raw.Contexts) == 0 {
				return nil, "", "", "", fmt.Errorf("no contexts found in kubeconfig; configure access to a Kubernetes cluster, or run timone --mode demo")
			}
			if name == "" {
				return nil, "", "", "", fmt.Errorf("no current kubeconfig context selected; list contexts with kubectl config get-contexts and select one with timone --context <name>")
			}
			return nil, "", "", "", fmt.Errorf("selected kubeconfig context does not exist; list contexts with kubectl config get-contexts and select one with timone --context <name>")
		}
		if ns == "" && !c.NamespaceExplicit {
			ns = selected.Namespace
		}
		cfg, e = loader.ClientConfig()
		if e != nil {
			return nil, "", "", "", fmt.Errorf("cannot initialize selected kubeconfig context; check cluster and user configuration")
		}
		auth = "configured-credentials"
		if cfg.BearerToken != "" || cfg.BearerTokenFile != "" {
			auth = "token"
		}
		if cfg.CertFile != "" || len(cfg.CertData) > 0 {
			auth = "client-certificate"
		}
	}
	if !validNamespace(ns) {
		return nil, "", "", "", fmt.Errorf("configured namespace is invalid")
	}
	u, e := url.Parse(cfg.Host)
	if e != nil || u.Scheme != "https" || u.Host == "" || u.User != nil || u.RawQuery != "" || u.Fragment != "" {
		return nil, "", "", "", fmt.Errorf("Kubernetes server must be an HTTPS URL")
	}
	if cfg.Insecure {
		return nil, "", "", "", fmt.Errorf("insecure-skip-tls-verify is not supported; configure a trusted CA")
	}
	if cfg.ExecProvider != nil {
		if !c.AllowExecAuth {
			return nil, "", "", "", fmt.Errorf("exec authentication is disabled; explicitly set TIMONE_ALLOW_EXEC_AUTH=true for a trusted local kubeconfig")
		}
		if cfg.ExecProvider.InteractiveMode == clientcmdapi.AlwaysExecInteractiveMode {
			return nil, "", "", "", fmt.Errorf("Timone requires a non-interactive exec credential plugin")
		}
		executable, err := os.Executable()
		if err != nil {
			return nil, "", "", "", fmt.Errorf("cannot locate Timone credential helper")
		}
		original := cfg.ExecProvider.Command
		args := append([]string{"credential-exec", original}, cfg.ExecProvider.Args...)
		cfg.ExecProvider = cfg.ExecProvider.DeepCopy()
		cfg.ExecProvider.Command = executable
		cfg.ExecProvider.Args = args
		cfg.ExecProvider.InteractiveMode = clientcmdapi.NeverExecInteractiveMode
		cfg.ExecProvider.StdinUnavailable = true
		cfg.ExecProvider.InstallHint = ""
		auth = "exec-plugin"
	}
	// Legacy auth-provider plugins are not supported by Kubernetes upstream cloud plugins.
	if cfg.AuthProvider != nil {
		return nil, "", "", "", fmt.Errorf("legacy auth-provider configuration is unsupported; migrate to an exec credential plugin")
	}
	cfg.Timeout = 30 * time.Second
	cfg.QPS = 20
	cfg.Burst = 30
	cfg.UserAgent = "timone/" + web.Version
	cfg.WarningHandler = rest.NoWarnings{}
	return cfg, name, ns, auth, nil
}
