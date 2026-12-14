# Legacy package directories

Git on `main` / current feature branches only tracks:

- `core`
- `vue`
- `vue-nuxt`
- `vue-shadcn`
- `react-shadcn`
- `jsonforms-nuxt`
- `props-schema`

If a local checkout still has empty or leftover folders such as `designer-nuxt-ui`, `designer-react`, `designer-react-css`, `designer-vue`, `jsonforms-nuxt-ui`, or `vue-nuxt-ui`, they are **not** in git — remove them locally:

```bash
rm -rf packages/designer-nuxt-ui packages/designer-react packages/designer-react-css \
  packages/designer-vue packages/jsonforms-nuxt-ui packages/vue-nuxt-ui
```

Then re-run `pnpm install`.
