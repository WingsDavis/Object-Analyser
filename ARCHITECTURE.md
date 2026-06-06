# Architecture Overview

This document outlines the architecture of the **Object Analyzer**.

## System Diagram (Mermaid)

```mermaid
flowchart TD
    subgraph Client ["Client (React SPA)"]
        UI[User Interface & Components]
        Local[LocalStorage / Offline Cache]
        SW[Service Worker]
        Tools[Pinch/Zoom & Enhance Filter]
    end

    subgraph Backend ["Express Node.js Server"]
        API[POST /api/analyze]
        Middle[Express JSON Middleware & CORS]
    end

    subgraph External ["External Services"]
        Gemini[Google Gemini 3.1 Pro API]
    end

    %% Client Interactions
    UI <--> Tools
    UI -->|Stores/Loads Data| Local
    UI -.->|Network Requests| SW
    
    %% Online Flow
    SW -->|Fetch Image Data| API
    API -->|Prompt & Base64 Payload| Gemini
    Gemini -->|JSON AI Output| API
    API -->|Parsed Result| SW
    SW --> UI
    
    classDef client fill:#f9f,stroke:#333,stroke-width:2px;
    classDef server fill:#bbf,stroke:#333,stroke-width:2px;
    classDef external fill:#bfb,stroke:#333,stroke-width:2px;
    
    class Client client;
    class Backend server;
    class External external;
```

## Core Components
1. **Client SPA (React + Vite)**: Handles device hardware access (file uploads via standard HTML input or Drag & Drop). Uses `react-zoom-pan-pinch` for accessible zooming capabilities. Captures offline state utilizing the Web Context API and a local Service Worker (`sw.js`).
2. **Backend API (Express `server.ts`)**: Serves as the security boundary. The Express engine runs the `/api/analyze` webhook. This ensures the `GEMINI_API_KEY` prevents exposed keys on the frontend and handles payload parsing safely. It provides rate limit handling (429 Fallback to Gemini Flash).
3. **Google Gemini Platform**: Does the heavy lifting. Evaluates image tensors to guess items, calculate weight metrics, and formulate robust JSON output.
