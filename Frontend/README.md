# AUREVA – Furniture & Living (Frontend)

React + Vite storefront for **AUREVA – Furniture & Living**, featuring a luxury-minimal editorial shopping experience, Razorpay checkout, customer account dashboard, interactive furniture hotspots, and **AI Room Studio** (`/ai-room-visualizer`).

## AI Room Studio

Customers can upload a photo of their room, mark rectangle or polygon furniture placement zones, browse and attach real AUREVA products and variants, save multiple room designs in MongoDB, and generate AI-edited room previews via the backend OpenAI GPT Image pipeline (`mock` mode is enabled by default until API credentials are configured). Full architecture and API docs live in `../backend/docs/AI_ROOM_VISUALIZER.md`.

## React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
