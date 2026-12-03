# BMW 3D Showroom

A modern BMW showroom website where you can look at every car in 3D. Spin the car, zoom in, change the lighting, and see the price and specs.

Built as a Web Engineering semester project.
- **Live Demo:** [https://bmw-showroom-website.vercel.app](https://bmw-showroom-website.vercel.app)
## Features

- Full-screen home page with a 3D BMW
- 22 BMW models with search, filters, and sorting
- Fast cards with small preview images
- Detail page with a 3D viewer (drag to rotate, scroll to zoom)
- Camera angles: Front, Side, Rear, Top, Three-quarter
- Lighting modes: Studio, Sunset, City, Night
- Auto spin and fullscreen mode
- Price, horsepower, engine, and other specs
- Test drive request form
- Works on desktop and mobile

## Tech Stack

- React + Vite
- Three.js, React Three Fiber, and Drei (3D)
- Supabase (database and 3D model storage)
- Plain CSS

## Getting Started

1. Clone the project and install packages:

```bash
npm install
```

2. Create a `.env` file in the project root:
- first download the Csv file from Data Folder and uplaod it on supabase data base then create .env file
```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

3. Start the project:

```bash
npm run dev
```

4. Open `http://localhost:5173`

## Supabase Setup

- Table name: `bmw_cars` (columns: id, name, year, model, body_type, category, engine, horsepower, drivetrain, condition, price_usd, is_featured, model_url)
- Storage bucket: `bmw-models` (stores the `.glb` 3D files)
- Add a public SELECT policy on the table so the website can read the data

If Supabase is not connected, the website uses a local copy of the data.

## Card Preview Images

The cards use small images to load fast. You only need to make them once:

1. Run the project and open `http://localhost:5173/#/thumbs`
2. Click **Start** and wait. A `thumbs.zip` file will download.
3. Extract it and put the images in `public/thumbs/`

## Tips for Faster 3D Loading

Large `.glb` files load slowly. You can make them much smaller with gltf-transform:

```bash
npm install -g @gltf-transform/cli
gltf-transform optimize input.glb output.glb --compress meshopt --texture-compress webp --texture-size 1024
```

## Project Structure

```
src/
  App.jsx        Home page, cards, filters
  Detail.jsx     Car detail page
  Scene.jsx      3D viewer
  Thumb.jsx      Card image
  Thumbs.jsx     Preview image maker tool
  lib.js         Supabase and helper code
  data/          Local backup data
```

## Author

Made by Muhammad Mubashir Shafique.
