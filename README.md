<!-- snackstack-generated-demo -->
<div align="center">
  <img src="images/logo.png" alt="SnackStack" width="220">

  # SnackStack
  ### Weekly Meal & Grocery Planner

  Plan your meals, discover recipes and manage your shopping list in one place.

  **[Open the interactive live demo](https://melissaposluoglu.github.io/snackstack-web/)**

  2024 · University of Stuttgart · Client project for AEB
</div>

---

## Project background

SnackStack was originally developed in **2024** as a collaborative project in the Software Engineering Lab (*Softwarepraktikum*) at the University of Stuttgart. **AEB was our external project client** within the course.

The project brought a practical meal-planning problem into an academic software engineering context: designing an application that connects recipe discovery, weekly meal scheduling, available ingredients and grocery preparation. Working as a team with an external client provided experience in collaborative software development, requirements, implementation and integration.

For this portfolio edition, the application and its recipe catalogue were localized into English in 2026. The original visual identity was retained and refined with responsive layouts, improved navigation and a standalone interactive web demo.

## Explore the application

| Feature | Description |
| --- | --- |
| Weekly meal planning | Organize meals by day, time and meal type, with editable calendar entries. |
| Recipe catalogue | Browse and search 50 recipes by category, preparation time or difficulty. |
| Recipe details | Review photos, ingredients, recorded nutritional information and step-by-step preparation. |
| Grocery list | Transfer ingredients into a shopping list and adjust quantities for different serving sizes. |
| Fridge management | Track ingredients already available at home, find matching recipes and avoid adding those ingredients to the shopping list. |
| Favorites | Mark recipes as favorites and reopen them directly in the planner. |
| Custom recipes | Create recipes with ingredients, preparation steps, nutritional values and an image. |
| Cooking challenges | Discover daily challenges and category-based recipe recommendations. |
| Cooking statistics | Explore the categories represented in your weekly meal plan with an interactive chart. |
| Calendar export | Download the meal plan as an `.ics` calendar file for applications such as Outlook and Google Calendar. |

### Try a typical workflow

1. Open **Fridge** and add ingredients you already have at home.
2. Select a matching recipe, view its details and adjust the servings.
3. Add a recipe to a day in the **Weekly Meal Plan**.
4. Transfer the required ingredients to the **Shopping List**.
5. Review your cooking statistics and export the weekly calendar.

## Technical architecture

SnackStack was originally implemented as a full-stack application, with a browser interface, an Express API and MongoDB recipe storage. This public portfolio edition runs in the browser using a bundled recipe dataset rather than a public backend.

```mermaid
flowchart LR
    UI["Browser interface<br/>HTML · CSS · JavaScript"]
    UI -->|"Live demo"| JSON["Bundled recipe catalogue"]
    UI -.->|"Original local full-stack mode"| API["Node.js · Express API"]
    API -.-> DB[("MongoDB · Mongoose")]
    UI --> CHART["Chart.js statistics"]
    UI --> ICS["ICS export"]
```

| Layer | Technologies |
| --- | --- |
| Frontend | HTML5, CSS3, vanilla JavaScript |
| Original backend | Node.js, Express |
| Original database | MongoDB, Mongoose |
| Visualization | Chart.js |
| Development environment | Git, npm, Docker |
| Portfolio deployment | GitHub Pages |

## About this demo

The hosted version includes all 50 translated built-in recipes, 482 ingredient entries and 314 preparation steps. It is interactive, but changes to meal plans, shopping lists, favorites and custom recipes are temporary and reset when the page is reloaded. No account or running database is required. Chart.js and the original Pacifico font use external CDN resources.

The full-stack source repository is separate from this public demonstration. Backend code, local database configuration and team photographs are not included here.

The demo build was checked with 17 automated offline regression checks covering recipe data, image references, UI handlers, filtering, quantity scaling, meal time validation, favorites, cooking statistics and calendar export. These checks complement, rather than replace, browser and database integration testing.

## Project team & history

**Original team (2024):** Melissa Posluoglu, Jessica Belovs and Dragos Ioan-Giurgi.

**Academic context:** Software Engineering Lab, University of Stuttgart, with AEB as the project client.

**Portfolio edition (2026):** English localization, responsive interface refinements, regression checks and a browser-only deployment.

SnackStack is presented as a collaborative university project, not an official AEB product. The original recipe and nutritional dataset is retained and has not been independently validated.
