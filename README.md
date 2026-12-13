# Cat Shelter Shifts

A mobile app (Expo / React Native) for scheduling the volunteers of a small cat shelter.
Made for the Graded Product Design development project, Savonia University of Applied Sciences, 2026.

The app uses hard-coded demo data and has no backend.

## Screens

1. **Shifts** – the week's shifts with a colored status (Empty, Needs 1, Full, Swap offered), "My shifts", and a filter for shifts that need people.
2. **Shift details** – who is coming, cat notes, vet trip details, sign up, offer a swap or take over a swap. Shifts with medication are locked for volunteers without medication training.
3. **Overview** (coordinator only) – empty and short shifts, urgent ones (within 48 hours) first, and a reminder button.

"Aa Large text" in the header makes all text 30 % larger.
Use the name buttons at the top of the Shifts screen to switch between the demo users (coordinator, student, retired volunteer, driver, new volunteer).

## Run

```bash
npm install
npx expo start
```

Then scan the QR code with the Expo Go app, or press `w` to open it in a web browser.
