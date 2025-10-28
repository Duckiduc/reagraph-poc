# React + Vite + Reagraph Project

This is a React.js project built with Vite and integrated with Reagraph for interactive graph visualization.

## Features

- ⚡ **Vite** - Fast build tool with Hot Module Replacement (HMR)
- ⚛️ **React.js** - Modern UI library with hooks and functional components
- 📊 **Reagraph** - Interactive graph visualization library
- 🔧 **ESLint** - Code linting and formatting

## Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

### Using Reagraph

To use Reagraph in your components, import it like this:

```jsx
import { GraphCanvas } from 'reagraph';

const MyGraph = () => {
  const nodes = [
    { id: '1', label: 'Node 1' },
    { id: '2', label: 'Node 2' },
  ];
  
  const edges = [
    { source: '1', target: '2', id: '1-2' }
  ];

  return (
    <GraphCanvas 
      nodes={nodes} 
      edges={edges} 
    />
  );
};
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/     # React components
├── assets/         # Static assets
├── App.jsx         # Main application component
└── main.jsx        # Application entry point
```
