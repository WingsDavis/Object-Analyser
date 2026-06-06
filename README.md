# Visual Weight & Dimension Estimator (Object Analyzer)

An open-source AI-powered tool that analyzes images to identify distinct objects, estimate their individual weights, dimensions, and determines the best mode of transport for pickup. 

## 🚀 Features

### Core AI Capabilities
*   **Object Identification:** Utilizes Google's Gemini 3.1 Pro (with automatic rate-limit fallback to Gemini 3.0 Flash) to detect all distinct objects within an uploaded image.
*   **Weight & Dimension Estimation:** Estimates the individual physical weight (e.g., kg/g) and dimensions (length, width, height, diameter) of the identified objects.
*   **Fragility & Packaging:** Detects fragile items and suggests specific packaging recommendations.
*   **Transport Recommendation:** Recommends the most suitable mode of transport (Motorbike, Tricycle, Taxi/Cab, or Truck) for picking up all the items together, including reasoning and estimated base costs.

### Image Tools
*   **Pan & Zoom:** Interactive image preview utilizing `react-zoom-pan-pinch` for close inspection of uploaded items.
*   **Clarity Enhancement:** Includes an SVG-based sharpen filter toggle (Enhance) to adjust saturation, contrast, and edge clarity of blurry or low-quality uploads.

### Offline & PWA Support
*   **Offline Mode:** Integrates a Service Worker (`sw.js`) to cache the application shell and allow offline access.
*   **Local Caching:** Automatically saves the most recent AI analysis report and image reference into `localStorage` so you can retrieve your last scan without an internet connection.

### Accessibility (a11y) & Utilities
*   **Multi-language Support:** Dynamic UI translation and Gemini AI prompted localization for English, Spanish, French, German, and Chinese. Report outputs, text-to-speech, and UI labels adapt instantly.
*   **Text-to-Speech:** Includes a "Read Aloud" feature utilizing the Web Speech API to dictate the analysis report, helping visually impaired users.
*   **Export Options:** Export the raw AI output by downloading a `.json` file, or use the one-click "Copy Report" button to copy a beautifully formatted text report to your clipboard.
*   **ARIA Labels:** Key UI elements include semantic HTML and ARIA labels for accessibility. 

## 🛠️ Tech Stack
*   **Frontend:** React 19, Vite, Tailwind CSS v4, Framer Motion
*   **Icons:** Lucide React
*   **AI:** `@google/genai` TypeScript SDK (Gemini API)
*   **Utilities:** `react-zoom-pan-pinch`

## 📦 Setup & Installation
1.  Clone the repository.
2.  Run `npm install` to install dependencies.
3.  Set up your `.env` file with your Gemini API key:
    ```
    GEMINI_API_KEY="YOUR_API_KEY"
    ```
4.  Run `npm run dev` to start the development server.

## 🤝 Open Source
This project is open-source. Feel free to fork, modify, or submit pull requests with improvements.
