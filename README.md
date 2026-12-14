# HydroBuddy 💧

**An animated hydration companion for websites, built with lightweight, framework-independent Web Components.**

HydroBuddy brings a friendly animated water-droplet mascot to your website. It helps visitors track their daily water intake, set hydration goals, and receive gentle reminders to stay hydrated.

**[🌐 Live Playground](https://hydrobuddy-ten.vercel.app/)** · **[📦 npm Package](https://www.npmjs.com/package/hydrobuddy)** · **[💻 GitHub Repository](https://github.com/SashankTatavolu/hydrobuddy)**

---

## ✨ Features

- 💧 Animated floating water-droplet mascot
- 📊 Daily hydration tracking and progress
- 🥤 Quick-add water intake buttons
- ✏️ Custom water intake amounts
- 🎯 Configurable daily hydration goal
- ⏰ Customizable hydration reminders
- 🌙 Light, dark, and automatic themes
- 🎨 Custom accent colors
- 📍 Bottom-left and bottom-right positioning
- 💾 Local browser storage
- ↩️ Undo the last water entry
- ♿ Keyboard accessibility and screen-reader support
- 🎭 Reduced-motion support
- 📱 Responsive design
- ⚡ Framework-independent Web Component

## 🚀 Live Demo

Try HydroBuddy in the interactive playground:

**[https://hydrobuddy-ten.vercel.app/](https://hydrobuddy-ten.vercel.app/)**

Customize the widget, experiment with its appearance and reminder settings, and generate configuration code for your website.

## 📦 Installation

Install HydroBuddy using npm:

```bash
npm install hydrobuddy
```

## ⚡ Quick Start

Import HydroBuddy into your JavaScript application:

```javascript
import "hydrobuddy";
```

Then add the custom element to your HTML:

```html
<hydro-buddy></hydro-buddy>
```

That's it! HydroBuddy will appear as a floating hydration companion on your website.

## ⚙️ Configuration

Customize HydroBuddy using HTML attributes:

```html
<hydro-buddy
  daily-goal="2500"
  theme="auto"
  position="bottom-right"
  accent-color="#00BFA6"
  reminders="true"
  reminder-interval="60"
  start-time="09:00"
  end-time="21:00"
  reminder-message="Hey! Take a break and drink some water 💧"
  amounts="150,250,500"
  mascot-size="medium"
  title="Stay Hydrated!"
  subtitle="Your daily hydration companion."
></hydro-buddy>
```

### Configuration Attributes

| Attribute             | Default              | Description                                          |
| --------------------- | -------------------- | ---------------------------------------------------- |
| `daily-goal`        | `2000`             | Daily hydration goal in millilitres                  |
| `position`          | `bottom-right`     | Widget position: `bottom-left` or `bottom-right` |
| `theme`             | `auto`             | Appearance: `light`, `dark`, or `auto`         |
| `accent-color`      | `#299dcc`          | Custom accent color                                  |
| `reminders`         | `true`             | Enable or disable reminders                          |
| `reminder-interval` | `60`               | Reminder interval in minutes                         |
| `start-time`        | `09:00`            | Start of active reminder hours                       |
| `end-time`          | `21:00`            | End of active reminder hours                         |
| `reminder-message`  | Default message      | Custom reminder message                              |
| `amounts`           | `150,250,500`      | Comma-separated quick-add amounts                    |
| `mascot-size`       | `medium`           | Mascot size: `small`, `medium`, or `large`     |
| `title`             | `Hey, hydrate! 💧` | Widget heading                                       |
| `subtitle`          | Default subtitle     | Widget description                                   |

## 🎨 Customization Examples

### Set a daily hydration goal

```html
<hydro-buddy daily-goal="3000"></hydro-buddy>
```

### Change the theme

```html
<hydro-buddy theme="dark"></hydro-buddy>
```

Available themes:

- `light`
- `dark`
- `auto`

### Customize quick-add amounts

```html
<hydro-buddy amounts="100,200,350,500"></hydro-buddy>
```

### Change mascot size

```html
<hydro-buddy mascot-size="large"></hydro-buddy>
```

### Disable reminders

```html
<hydro-buddy reminders="false"></hydro-buddy>
```

## 📡 Events

HydroBuddy dispatches custom DOM events that your application can listen to.

### `hydro:drink`

Fires when a visitor logs water intake.

```javascript
document.addEventListener("hydro:drink", (event) => {
  console.log("Water intake:", event.detail);
});
```

Event detail:

```javascript
{
  amount: 250,
  consumed: 750,
  previousConsumed: 500,
  goal: 2500
}
```

### `hydro:goal-reached`

Fires when the visitor reaches their daily hydration goal.

```javascript
document.addEventListener("hydro:goal-reached", (event) => {
  console.log("Daily goal reached!", event.detail);
});
```

### `hydro:reminder`

Fires when a hydration reminder is displayed.

```javascript
document.addEventListener("hydro:reminder", (event) => {
  console.log("Reminder:", event.detail.message);
});
```

### Other Events

| Event                   | Description                                           |
| ----------------------- | ----------------------------------------------------- |
| `hydro:undo`          | Fires when the visitor removes their last water entry |
| `hydro:widget-toggle` | Fires when the widget opens or closes                 |
| `hydro:storage-error` | Fires when browser storage cannot save hydration data |

All custom events bubble and are composed, allowing applications to listen for them outside the component's Shadow DOM.

## 🔒 Data Storage and Privacy

HydroBuddy stores daily hydration entries in the visitor's browser using `localStorage`.

- No account registration required.
- No backend server required.
- No external analytics by default.
- Hydration entries remain in the visitor's browser.
- Data is organized by local calendar date.

HydroBuddy does not currently synchronize data across devices.

## ⏰ Reminder Behaviour

Hydration reminders use browser JavaScript timers.

- Reminders respect configured active hours.
- Visitors can pause and resume reminders.
- Visitors can snooze reminders.
- Logging water resets the reminder interval.
- Reminders are handled when the page is open and visible.

**Note:** Background notifications are not currently supported. Reminders may be delayed while the browser tab is hidden or the page is closed.

## ♿ Accessibility

HydroBuddy includes:

- Keyboard interaction
- Visible focus indicators
- Screen-reader announcements
- Accessible progress information
- Reduced-motion preferences
- Responsive layout

## 🌐 Browser Compatibility

HydroBuddy requires a modern browser with support for:

- Custom Elements
- Shadow DOM
- ES Modules
- `localStorage`
- CSS animations

## 🛠️ Development

Clone the repository:

```bash
git clone https://github.com/SashankTatavolu/hydrobuddy.git
cd hydrobuddy
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build the package:

```bash
npm run build
```

Run tests:

```bash
npm test
```

## 🤝 Contributing

Contributions, suggestions, and bug reports are welcome!

If you find a bug or have an idea for improvement:

1. Open an issue describing the problem or suggestion.
2. Fork the repository.
3. Create a feature branch.
4. Submit a pull request.

Please include relevant details and testing information with your contribution.

## 📄 License

HydroBuddy is released under the MIT License.

See [LICENSE](LICENSE) for details.

---

**Built with 💧 for a more hydrated web.**
