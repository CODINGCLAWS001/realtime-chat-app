# Relay chat demo

Relay is a responsive messaging app demo built with React, TypeScript, and Vite. It includes seeded direct and group conversations, searchable chats and messages, unread filters, file attachments, a conversation details panel, and a composer that supports Enter to send and Shift+Enter for a new line.

## Live demo

https://codingclaws001.github.io/realtime-chat-app/

## Run locally

```bash
npm install
npm run dev
```

The demo keeps messages and new conversations in this browser's local storage. It does not include account authentication or a shared server, so messages are not delivered to other users or devices.

## Build

```bash
npm run build
npm run preview
```

GitHub Actions builds the Vite app and deploys the `dist` folder to GitHub Pages when changes reach `main`.
