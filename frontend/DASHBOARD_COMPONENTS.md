# Dashboard Components Checklist

### 1) function to get Weather Data and Weather Context 
    - 



## 📋 Component Dependency Tree

```
DashboardPage
├── Navbar (showing user greeting, logout)
├── WeatherCard (shows weather data)
├── SongCard[] (grid view) OR SongTable (table view)
├── LoadingSpinner (while loading)
└── ManualWeatherModal (when user clicks "Set weather manually")
```

---

## 🎨 Styling Notes

- Use **Tailwind CSS** classes
- **Color scheme** (from your CSS):
  - Primary: `bg-purple-500`, `text-purple-400`
  - Secondary: `bg-cyan-500`, `text-cyan-400`
  - Background: `bg-slate-950`, `bg-slate-800`, `bg-slate-900`
  - Border: `border-slate-700`
  - Text: `text-slate-100`, `text-slate-300`, `text-slate-400`
  - Hover states with opacity: `hover:bg-slate-800`, `hover:text-slate-200`

- **Spacing**:
  - Cards: `p-6`, `rounded-lg`
  - Grid gap: `gap-5`
  - Padding top for navbar: `pt-32`

---

## 🔧 API Endpoints (Backend)

These are the endpoints your dashboard needs:

1. **GET** `/auth/me` - Check if user is authenticated
2. **GET** `/api/recommendations` - Fetch songs for current weather
3. **POST** `/api/recommendations` - Fetch songs for manual weather selection
4. **POST** `/api/liked-songs` - Add song to liked list
5. **DELETE** `/api/liked-songs` - Remove song from liked list
6. **POST** `/auth/logout` - Logout user
7. **GET** `/api/spotify/login` - Spotify OAuth redirect

---

## 🚀 Next Steps

1. Create `LoadingSpinner.tsx` (simple, quick win)
2. Create `Navbar.tsx` (basic structure, no real routing yet)
3. Create `WeatherCard.tsx` (display weather data)
4. Create `SongTableView.tsx` (alternative view for songs)
5. Create `ManualWeatherModal.tsx` (form with dropdowns)
6. Wire up API calls in Dashboard page
7. Test end-to-end with backend

---

## 💡 Tips

- For icons, keep using inline SVGs like you did in `SongCard`
- Use `useState` for modal visibility, loading states
- For table styling, reference the original `dashboard.css` (lines 200-320)
- Make sure `credentials: 'include'` is set on all fetch calls for cookies
