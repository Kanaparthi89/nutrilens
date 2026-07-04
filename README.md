# NutriLens

NutriLens is a web application that helps users explore and understand nutrition information using the Open Food Facts database. Users can search for food products, compare nutritional values, save favorite items, create simple meal plans, and view nutrition summaries through an intuitive interface.

The application is built with React, TypeScript, and Vite, focusing on responsive design, reusable components, and efficient data fetching.

---

## Features

* Search millions of food products by name
* View detailed nutrition information
* Compare nutritional values between products
* Save favorite foods for quick access
* Create and manage daily meal plans
* Nutrition dashboard with macro summaries
* Export meal plans and nutrition reports as PDF
* Responsive design for desktop, tablet, and mobile devices
* Dark mode support

---

## Tech Stack

### Frontend

* React
* TypeScript
* Vite
* React Router
* Tailwind CSS

### State Management & Data Fetching

* TanStack React Query
* Context API

### Charts & Visualization

* Recharts

### PDF Generation

* jsPDF

### Data Source

* Open Food Facts API

---

## Project Structure

```text
src/
├── components/
├── pages/
├── layouts/
├── hooks/
├── services/
├── context/
├── types/
├── utils/
├── constants/
└── assets/
```

---

## Getting Started

### Clone the repository

```bash
git clone <repository-url>
```

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

Open your browser and navigate to:

```
http://localhost:5173
```

---

## Build for Production

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## Data Attribution

Nutrition information is sourced from the Open Food Facts database and is available under the Open Database License (ODbL). Product information may vary depending on community contributions and updates.

---

## Future Improvements

* Barcode scanning support
* Personalized nutrition goals
* User authentication
* Cloud synchronization
* Advanced filtering and sorting
* Meal recommendations based on nutritional targets

---

## License

This project is intended for educational and demonstration purposes. Please refer to the Open Food Facts licensing terms for the use of their data.
