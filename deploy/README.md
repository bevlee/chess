# Chess deployment

Bev Deploy layout: Docker Hub, Skaffold, Kustomize, Traefik and cert-manager.

- Host: `chess.bevsoft.com`
- Kubernetes context: `context-cluster1-cszouotwbgq`
- Namespace / deployment / service: `chess`
- Image: `docker.io/bevdev1/chess`
- Target platform: `linux/arm64`
- Container: non-root Nginx on 8080; health: `/healthz`
- TLS: Certificate `chess-tls`, ClusterIssuer `letsencrypt-prod`
- No database or persistent volume; notes stay in the visitor's browser.

The native Node build stage uses the build machine's architecture. The ARM64 final stage copies the static build into Nginx without executing target-platform commands, so Griffin does not need ARM emulation.

Before release, run `npm ci`, `npm run check`, `npm test`, `npm run build`, `kubectl --context=context-cluster1-cszouotwbgq kustomize k8s`, and `skaffold diagnose`. Authenticate Docker as `bevdev1` using password stdin, never a token in shell arguments. Verify the image is publicly pullable or supply an explicitly configured imagePullSecret.

Commit and push the tested source to origin. Create a fresh version tag without moving existing tags, then push it. Deploy:

```sh
skaffold run --kube-context=context-cluster1-cszouotwbgq --namespace=chess
kubectl --context=context-cluster1-cszouotwbgq -n chess rollout status deployment/chess --timeout=300s
kubectl --context=context-cluster1-cszouotwbgq -n chess wait --for=condition=Ready certificate/chess-tls --timeout=300s
curl --fail https://chess.bevsoft.com/healthz
```

Verify both the JS worker and WASM file return 200; WASM must be `application/wasm`. `/chess-source.tar.gz` contains the corresponding app source and build configuration for this image. `/licenses/` contains dependency notices. No special cross-origin-isolation headers are needed by the single-threaded engine.

For rollback, inspect `kubectl ... rollout history deployment/chess` and select the intended revision. This app has no migrations. Retain registry tags needed for rollback.
