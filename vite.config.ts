import { defineConfig } from 'vite'

// Relative asset URLs: the same build works at https://hugogresse.github.io/img2emoji/,
// on a custom domain, and under `vite preview`.
export default defineConfig({
  base: './',
})
