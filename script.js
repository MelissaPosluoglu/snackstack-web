/**
 * Switches the visibility of the meal plan card.
 */
function toggleMealPlan() {
    const mealPlanCard = document.getElementById('meal-plan');
    mealPlanCard.classList.toggle('hidden');
}

function selectAllItems() {
    const checkboxes = document.querySelectorAll('#shopping-list-items input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.checked = true;
    });
}

/**
 * Adds a new item to the shopping list.
 */
function addItem() {
    const ul = document.querySelector("#shopping-list ul");
    const li = document.createElement("li");
    li.innerHTML = '<input type="checkbox"> <input type="text" placeholder="Add an item...">';
    ul.appendChild(li);
}

/**
 * Deletes selected items from the shopping list.
 */
function deleteSelectedItems() {
    const ul = document.getElementById("shopping-list-items");
    const checkboxes = ul.querySelectorAll("input[type='checkbox']:checked");
    checkboxes.forEach(checkbox => {
        checkbox.parentElement.remove();
    });
}

document.getElementById("meal-type").addEventListener("change", updateTimeOptions);
updateTimeOptions();

let currentPortions = 4;
let recipes = [];
let filteredRecipes = [];

// The local application uses its own REST API; the static demo is offline from it.
const demoMode = window.SNACKSTACK_CONFIG?.mode === 'demo';
const customDemoRecipes = [];

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, c => ({
        '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
    }[c]));
}

function recipeImagePath(value) {
    if (typeof value !== 'string') return 'images/logo.png';
    if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value)) return value;
    // Do not request historical external image hosts; use the local image assets.
    try {
        const name = decodeURIComponent(new URL(value, document.baseURI).pathname.split('/').pop());
        if (/^[^/\\<>:"?*|]+\.jpe?g$/i.test(name))
            return 'images/recipes/' + encodeURIComponent(name);
    } catch {}
    return 'images/logo.png';
}

async function loadRecipes() {
    try {
        const response = await fetch(demoMode ? './recipes.json' : '/api/recipes');
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const data = await response.json();
        if (!Array.isArray(data)) throw new Error('Invalid recipe data');
        recipes = [...data, ...(demoMode ? customDemoRecipes : [])].map(recipe => ({
            ...recipe, image: recipeImagePath(recipe.image)
        }));
        filteredRecipes = recipes;
        updateRecipeDropdown();
        return true;
    } catch (error) {
        console.error('Error loading recipes:', error);
        alert('Recipes could not be loaded. Please check the connection and try again.');
        return false;
    }
}

/**
 * Updates the recipe dropdown with the filtered recipes.
 */
function updateRecipeDropdown() {
    const recipeDropdown = document.getElementById('recipe-name');
    recipeDropdown.innerHTML = '<option value="">Choose a recipe...</option>';

    filteredRecipes.forEach(recipe => {
        const option = document.createElement('option');
        option.value = recipe.name;
        option.textContent = recipe.name;
        recipeDropdown.appendChild(option);
    });
    recipeDropdown.disabled = false;
}

/**
 * Filters recipes by the selected category.
 * @param {string} category - The selected category.
 */
function filterRecipesByCategory(category) {
    const recipeDropdown = document.getElementById('recipe-name');
    recipeDropdown.disabled = true;
    recipeDropdown.innerHTML = '<option value="">Choose a recipe...</option>';

    if (category === "All Recipes" || !category) {
        filteredRecipes = recipes;
        updateRecipeDropdown();
        displayIngredients();
    } else if (category) {
        filteredRecipes = recipes.filter(recipe => recipe.categories.includes(category));
        updateRecipeDropdown();
        displayIngredients();
    }
}

// Opens the about us popup by setting its display style to "flex".
function openTeamPopup() {
    document.getElementById("team-popup").style.display = "flex";
}

// Closes the team popup by setting its display style to "none".
function closeTeamPopup() {
    document.getElementById("team-popup").style.display = "none";
}
// When the logo is clicked, the `openTeamPopup` function is executed.
document.querySelector(".logo").addEventListener("click", openTeamPopup);

// Give the original illustrated controls the same keyboard behavior as buttons.
document.addEventListener("keydown", event => {
    if ((event.key === "Enter" || event.key === " ") &&
        event.target.matches('header [role="button"], #favorite-icon, #favorite-recipes-list [role="button"]')) {
        event.preventDefault();
        event.target.click();
    }
});


/**
 * Displays ingredients for the selected recipe.
 */
function displayIngredients() {
    // Get element references
    const selectedRecipeName = document.getElementById('recipe-name')?.value;
    const ingredientsList = document.getElementById('recipe-ingredients');
    const preparationTimeElement = document.getElementById('preparation-time');
    const difficultyElement = document.getElementById('difficulty');
    const stepsList = document.getElementById('recipe-steps');
    const nutrientsElement = document.getElementById('recipe-nutrients');

    if (!ingredientsList || !preparationTimeElement || !difficultyElement || !stepsList || !nutrientsElement) {
        console.error("One or more required elements are missing.");
        return;
    }

    ingredientsList.innerHTML = "";
    preparationTimeElement.textContent = "";
    difficultyElement.textContent = "";
    stepsList.innerHTML = "";
    nutrientsElement.innerHTML = "";

    const selectedRecipe = recipes.find(recipe => recipe.name === selectedRecipeName);
    const heart = document.getElementById("favorite-icon");
    heart.style.display = selectedRecipe ? "inline-block" : "none";
    heart.src = favoriteRecipes.includes(selectedRecipeName) ? "images/heart-filled.png" : "images/heart-outline.png";
    heart.setAttribute("aria-pressed", String(favoriteRecipes.includes(selectedRecipeName)));
    const preview = document.getElementById("recipe-preview");
    preview.hidden = !selectedRecipe;
    document.getElementById("recipe-info").hidden = !selectedRecipe;
    if (selectedRecipe) {
        const image = document.getElementById("recipe-preview-image");
        image.src = selectedRecipe.image || "images/logo.png";
        image.alt = selectedRecipe.name;
        document.getElementById("recipe-preview-name").textContent = selectedRecipe.name;
        const categories = selectedRecipe.categories.filter(category => category !== "All Recipes");
        document.getElementById("recipe-preview-categories").textContent =
            [selectedRecipe.preparationTime, selectedRecipe.difficulty, ...categories].filter(Boolean).join(" · ");
    }
    if (!selectedRecipeName) return;

    if (selectedRecipe) {
        if (selectedRecipe.ingredients?.length) {
            selectedRecipe.ingredients.forEach(ingredient => {
                const li = document.createElement('li');
                li.textContent = scaleIngredient(ingredient, currentPortions / 4);
                ingredientsList.appendChild(li);
            });
        } else {
            ingredientsList.innerHTML = "<li>No ingredients available</li>";
        }

        preparationTimeElement.textContent = `Preparation time⏱️: ${selectedRecipe.preparationTime || "not available"}`;
        difficultyElement.textContent = `Difficulty🛠️: ${selectedRecipe.difficulty || "not available"}`;

        if (selectedRecipe.nutrients) {
            nutrientsElement.innerHTML = `
                <p>Calories🔥: ${escapeHtml(selectedRecipe.nutrients.calories ?? 0)} kcal</p>
                <p>Protein💪: ${escapeHtml(selectedRecipe.nutrients.proteins ?? 0)} g</p>
                <p>Carbohydrates🍞: ${escapeHtml(selectedRecipe.nutrients.carbs ?? 0)} g</p>
                <p>Fat🥑: ${escapeHtml(selectedRecipe.nutrients.fats ?? 0)} g</p>
            `;
        } else {
            nutrientsElement.innerHTML = "<p>No nutritional information available</p>";
        }

        if (selectedRecipe.preparationSteps?.length) {
            selectedRecipe.preparationSteps.forEach((step, index) => {
                const li = document.createElement('li');
                li.innerHTML = `<input type="checkbox" id="step-${index}"> ${escapeHtml(step)}`;
                stepsList.appendChild(li);
            });
        } else {
            stepsList.innerHTML = "<li>No preparation steps available</li>";
        }
    } else {
        console.error("Recipe not found:", selectedRecipeName);
        preparationTimeElement.textContent = "Recipe not found";
    }


}


/**
 * Displays a popup recommending a random recipe from a specific category.
 *
 * @param {string} category - category from which to select a recipe.
 */
function showRecommendationPopup(category) {
    const categoryRecipes = recipes.filter(recipe => recipe.categories.includes(category));

    if (categoryRecipes.length === 0) {
        alert("No more recipes are available in this category.");
        return;
    }

    const randomRecipe = categoryRecipes[Math.floor(Math.random() * categoryRecipes.length)];

    const popup = document.createElement('div');
    popup.style.position = 'fixed';
    popup.style.top = '50%';
    popup.style.left = '50%';
    popup.style.transform = 'translate(-50%, -50%)';
    popup.style.backgroundColor = '#fff';
    popup.style.padding = '20px';
    popup.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';
    popup.style.borderRadius = '10px';
    popup.style.zIndex = '1000';
    popup.style.textAlign = 'center';

    popup.innerHTML = `
        <h2>Recommendation!</h2>
        <p>We recommend: <strong>${escapeHtml(randomRecipe.name)}</strong> from the category <em>${escapeHtml(category)}</em>.</p>
        <button onclick="this.parentElement.remove()">Close</button>
    `;

    document.body.appendChild(popup);
}

let favoriteRecipes = [];

/**
 * Opens the weekly meal planner with the selected favorite recipe.
 * @param {string} recipeName - The name of the selected recipe.
 */
function openMealPlannerWithFavorite(recipeName) {
    const mealPlan = document.getElementById('meal-plan');
    mealPlan.classList.remove('hidden');
    mealPlan.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const categoryDropdown = document.getElementById('recipe-category');
    categoryDropdown.value = "All Recipes";
    filterRecipesByCategory("All Recipes");

    const recipeDropdown = document.getElementById('recipe-name');
    recipeDropdown.value = recipeName;

    displayIngredients();
}

/**
 * Opens the favorite popup and sets up event listeners for each favorite recipe.
 */
function openFavoritePopup() {
    const favoritePopup = document.getElementById('favorite-popup');
    const favoriteList = document.getElementById('favorite-recipes-list');

    // Clear and populate the favorite list
    favoriteList.innerHTML = '';
    if (favoriteRecipes.length === 0) {
        favoriteList.innerHTML = '<li>No favorites saved.</li>';
    } else {
        favoriteRecipes.forEach(recipe => {
            const li = document.createElement('li');
            li.textContent = recipe;

            // Add event listener for each recipe
            li.setAttribute('role', 'button');
            li.setAttribute('tabindex', '0');
            li.addEventListener('click', () => {
                closeFavoritePopup();
                openMealPlannerWithFavorite(recipe);
            });
            favoriteList.appendChild(li);
        });
    }

    // Show the popup
    favoritePopup.style.display = 'block';
}

/**
 * Closes the favorites popup.
 */
function closeFavoritePopup() {
    const favoritePopup = document.getElementById('favorite-popup');
    favoritePopup.style.display = 'none';
}

/**
 * Adds or removes a recipe from the favorites list.
 */
function toggleFavoriteRecipe() {
    const recipeName = document.getElementById('recipe-name').value;
    const favoriteIcon = document.getElementById('favorite-icon');

    if (!recipeName) return;
    if (favoriteRecipes.includes(recipeName)) {
        favoriteRecipes = favoriteRecipes.filter(recipe => recipe !== recipeName);
        favoriteIcon.src = 'images/heart-outline.png';
        alert(`${recipeName} was removed from favorites.`);
    } else {
        favoriteRecipes.push(recipeName);
        favoriteIcon.src = 'images/heart-filled.png';
        alert(`${recipeName} was added to favorites.`);
    }

    favoriteIcon.setAttribute('aria-pressed', String(favoriteRecipes.includes(recipeName)));
    console.log('Current favorites:', favoriteRecipes);
}


/**
 * When the heart icon is clicked,event listener triggers the
 * `openFavoritePopup` function to display the favorites popup.
 */
// The navigation container supplies the click handler.

// Updates the visibility and state of the favorite icon based on the selected recipe.
document.getElementById('recipe-name').addEventListener('change', () => {
    const recipeName = document.getElementById('recipe-name').value;
    const favoriteIcon = document.getElementById('favorite-icon');

    if (recipeName) {
        favoriteIcon.style.display = 'inline-block'; // Show the heart icon
        // Set heart icon state based on whether the recipe is a favorite
        favoriteIcon.src = favoriteRecipes.includes(recipeName)
            ? 'images/heart-filled.png' // Filled heart if favorite
            : 'images/heart-outline.png'; // Outline heart if not favorite
    } else {
        favoriteIcon.style.display = 'none'; // Hide the heart icon
    }
});


/**
 * Adds a recipe to a specific day.
 * @param {string} dayId - The ID of the day
 */
let mealCategoryCount = {}; // Object for tracking meals per category

function addRecipeToDay(dayId) {
    const recipeDropdown = document.getElementById('recipe-name');
    const timeDropdown = document.getElementById('time');
    const mealTypeDropdown = document.getElementById('meal-type');
    const categoryDropdown = document.getElementById('recipe-category');

    // Retrieve selected values
    const selectedRecipeName = recipeDropdown.value;
    const selectedTime = timeDropdown.value;
    const selectedMealType = mealTypeDropdown.value;
    const selectedCategory = categoryDropdown.value;

    // Input validation
    if (!selectedRecipeName) {
        alert("Please choose a recipe before adding it.");
        return;
    }

    if (!isValidTime(selectedTime)) {
        alert("Please enter a valid time in HH:MM format.");
        return;
    }

    if (!selectedMealType) {
        alert("Please choose a meal.");
        return;
    }

    // Find the selected recipe from the global recipe list
    const selectedRecipe = recipes.find(recipe => recipe.name === selectedRecipeName);
    if (!selectedRecipe) {
        alert("The selected recipe was not found.");
        return;
    }

    const recipeContainer = document.getElementById(`${dayId}-recipes`);

    //Create a new recipe entry object
    const recipeEntry = {
        name: selectedRecipe.name,
        time: selectedTime,
        mealType: capitalize(selectedMealType),
        displayedCategory: selectedCategory || 'All Recipes',
        allCategories: selectedRecipe.categories,
        image:selectedRecipe.image
    };

    // Check existing recipes for duplicates
    let allRecipes = Array.from(recipeContainer.children).map(child => ({
        name: child.getAttribute('data-name'),
        time: child.getAttribute('data-time'),
        mealType: child.getAttribute('data-mealType'),
        displayedCategory: child.getAttribute('data-displayedCategory'),
        allCategories: child.getAttribute('data-allCategories')?.split(",") || [] ,
        image: child.querySelector('img')?.getAttribute('src') || 'images/logo.png'
    }));

    if (allRecipes.some(recipe => recipe.name === recipeEntry.name && recipe.time === recipeEntry.time)) {
        alert("This recipe has already been added on this day at this time.");
        return;
    }

    // Add the new recipe entry and sort all recipes by time
    allRecipes.push(recipeEntry);
    allRecipes.sort((a, b) => a.time.localeCompare(b.time));

    // Update the recipe container with sorted entries
    recipeContainer.innerHTML = "";
    allRecipes.forEach(recipe => {
        const recipeDiv = document.createElement('div');
        recipeDiv.className = "recipe-entry";
        recipeDiv.setAttribute('data-name', recipe.name);
        recipeDiv.setAttribute('data-time', recipe.time);
        recipeDiv.setAttribute('data-mealType', recipe.mealType);
        recipeDiv.setAttribute('data-displayedCategory', recipe.displayedCategory);
        recipeDiv.setAttribute('data-allCategories', recipe.allCategories.join(","));
        recipeDiv.innerHTML = `
            <span>${escapeHtml(recipe.name)} (${escapeHtml(recipe.time)}) - <em>${escapeHtml(recipe.displayedCategory)}</em></span>
            <img src="${escapeHtml(recipe.image)}" width="80" height="80" />
            <button onclick="editRecipe('${dayId}', this)">Edit</button>
            <button onclick="deleteRecipeFromDay('${dayId}', this)">Delete</button>
        `;
        recipeContainer.appendChild(recipeDiv);
    });

    // Update the meal category count and show a recommendation if a category reaches 3
    if (!mealCategoryCount[selectedCategory]) {
        mealCategoryCount[selectedCategory] = 0;
    }
    mealCategoryCount[selectedCategory]++;

    if (mealCategoryCount[selectedCategory] === 3) {
        showRecommendationPopup(selectedCategory);
    }
}

/**
 * Edits the time and meal of a recipe for a specific day.
 *
 * @param {string} dayId - The ID of the day container where the recipe is located.
 * @param {HTMLElement} buttonElement - The button element that triggered the edit action.
 */
function editRecipe(dayId, buttonElement) {
    const recipeEntry = buttonElement.parentElement;
    const currentName = recipeEntry.getAttribute('data-name');
    const currentTime = recipeEntry.getAttribute('data-time') || "00:00";
    const currentMealType = recipeEntry.getAttribute('data-mealType');

    // If the time is invalid, an alert is shown, and the function exits
    const enteredTime = prompt("Enter a new time (e.g. 14:00):", currentTime);
    if (enteredTime === null) return;
    const newTime = enteredTime.trim().padStart(5, '0');

    if (!isValidTime(newTime)) {
        alert("Please enter a valid time in HH:MM format.");
        return;
    }

    // If no meal type is provided, an alert is shown, and the function exits
    const newMealType = prompt("Enter a new meal (Breakfast, Lunch, Dinner, Dessert, Snacks):", currentMealType);

    if (newMealType === null) return;
    if (!newMealType.trim()) {
        alert("Please choose a meal.");
        return;
    }

    // Validate if the meal type aligns with the selected time
    const isValid = validateMealTypeByTime(newTime, newMealType);
    if (!isValid) {
        alert(`The time ${newTime} does not match the meal ${capitalize(newMealType)}.`);
        return;
    }

    // Update the recipe entry with the new time and meal type
    recipeEntry.setAttribute('data-time', newTime);
    recipeEntry.setAttribute('data-mealType', capitalize(newMealType));

    const recipeImage = recipeEntry.querySelector('img')?.getAttribute('src') || 'images/logo.png';

    recipeEntry.innerHTML = `
    <span>${escapeHtml(currentName)} (${escapeHtml(newTime)}) - <em>${escapeHtml(recipeEntry.getAttribute("data-displayedCategory"))}</em></span>
    <img src="${escapeHtml(recipeImage)}" width="80" height="80" />
    <button onclick="editRecipe('${dayId}', this)">Edit</button>
    <button onclick="deleteRecipeFromDay('${dayId}', this)">Delete</button>
`;


    sortRecipesByTime(dayId);
}

/**
 * Validates the format of a given time string.
 *
 * @param {string} time - The time string to validate (format: HH:MM).
 * @returns {boolean} - Returns true if the time is valid, otherwise false.
 */
function isValidTime(time) {
    const timeRegex = /^([01]?[0-9]|2[0-3]):([0-5][0-9])$/;
    return timeRegex.test(time);
}

/**
 * Validates if the time matches the meal type.
 * @param {string} time - The input time.
 * @param {string} mealType - The meal type.
 * @returns {boolean} True if valid, false otherwise.
 */
function validateMealTypeByTime(time, mealType) {
    const [hour] = time.split(':').map(Number);

    switch (mealType.trim().toLowerCase()) {
        case "breakfast":
            return hour >= 5 && hour < 12;
        case "lunch":
            return hour >= 12 && hour < 17;
        case "dinner":
            return hour >= 17 && hour < 22;
        case "dessert":
            return hour >= 12 && hour <= 22 && (hour < 22 || time.endsWith(":00"));
        case "snacks":
            return hour >= 5 && hour <= 22 && (hour < 22 || time.endsWith(":00"));
        default:
            return false;
    }
}

/**
 * Sorts recipes by time for a specific day.
 * @param {string} dayId - The ID of the day.
 */
function sortRecipesByTime(dayId) {
    const recipeContainer = document.getElementById(`${dayId}-recipes`);
    const recipes = Array.from(recipeContainer.children);

    recipes.sort((a, b) => {
        const timeA = a.getAttribute('data-time');
        const timeB = b.getAttribute('data-time');
        return timeA.localeCompare(timeB);
    });

    recipeContainer.innerHTML = "";
    recipes.forEach(recipe => recipeContainer.appendChild(recipe));
}

/**
 * Capitalizes the first letter of a string.
 */
function capitalize(text) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}
/**
 * Deletes a recipe from a specific day.
 * @param {string} dayId - The ID of the day.
 */
function deleteRecipeFromDay(dayId, buttonElement) {
    const recipeEntry = buttonElement.parentElement;
    recipeEntry.remove();
}

/**
 * Updates the available time options based on the selected meal type.
 */
function updateTimeOptions() {
    const timeSelect = document.getElementById("time");
    timeSelect.innerHTML = "";

    const mealType = document.getElementById("meal-type").value;
    let timeOptions = [];

    switch (mealType) {
        case "breakfast":
            timeOptions = ["05:00", "05:30", "06:00", "06:30", "07:00",
                "07:30", "08:00", "08:30", "09:00", "09:30",
                "10:00", "10:30", "11:00", "11:30"];
            break;
        case "lunch":
            timeOptions = ["12:00", "12:30", "13:00", "13:30", "14:00",
                "14:30", "15:00", "15:30", "16:00"];
            break;
        case "dinner":
            timeOptions = ["17:00", "17:30", "18:00", "18:30", "19:00",
                "19:30", "20:00", "20:30", "21:00"];
            break;
        case "dessert":
            timeOptions = [ "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
                "15:00", "15:30", "16:00", "16:30", "17:00",
                "17:30", "18:00", "18:30", "19:00", "19:30",
                "20:00", "20:30", "21:00", "21:30", "22:00"];
            break;
        case "snacks":
            timeOptions = ["05:00", "05:30", "06:00", "06:30", "07:00",
                "07:30", "08:00", "08:30", "09:00", "09:30",
                "10:00", "10:30", "11:00", "11:30", "12:00",
                "12:30", "13:00", "13:30", "14:00", "14:30",
                "15:00", "15:30", "16:00", "16:30", "17:00",
                "17:30", "18:00", "18:30", "19:00", "19:30",
                "20:00", "20:30", "21:00", "21:30", "22:00"];
            break;
    }

    timeOptions.forEach(time => {
        const option = document.createElement("option");
        option.value = time;
        option.textContent = time;
        timeSelect.appendChild(option);
    });
}

/**
 * Scales an ingredient based on a multiplication factor.
 * @param {string} ingredient - The ingredient in text format, including quantity and unit.
 * @param {number} factor - The factor by which the ingredient should be scaled.
 * @returns {string} The scaled ingredient.
 */
function scaleIngredient(ingredient, factor) {
    return ingredient.replace(/^\s*(\d+(?:\.\d+)?)/, (_, quantity) => String(Number((Number(quantity)*factor).toFixed(2))));
}

/**
 * Updates the number of portions and adjusts the ingredient list accordingly.
 * @param {number} change - The change in the number of portions (positive or negative).
 */
function updatePortions(change) {
    currentPortions = Math.max(2, Math.min(10, currentPortions + change));
    document.getElementById('portion-count').textContent = `${currentPortions} Servings`;
    displayIngredients();
}

/**
 * Adds the ingredients of the selected recipe to the shopping list.
 */
function addIngredientsToList() {
    const selectedRecipeName = document.getElementById('recipe-name').value;
    const shoppingList = document.getElementById('shopping-list-items');

    const selectedRecipe = recipes.find(recipe => recipe.name === selectedRecipeName);

    if (!selectedRecipe) {
        alert("The selected recipe was not found.");
        return;
    }

    selectedRecipe.ingredients.forEach(ingredient => {
        const normalizedIngredient = ingredient.toLowerCase().trim();

        // Check if the ingredient is already in the fridge
        const isInFridge = fridgeIngredients.some(fridgeIngredient => {
            const fridgeIngredientNormalized = fridgeIngredient.toLowerCase().trim();
            return (
                normalizedIngredient.includes(fridgeIngredientNormalized) ||
                fridgeIngredientNormalized.includes(normalizedIngredient)
            );
        });

        if (!isInFridge) {
            // Scale the ingredient and add it to the shopping list
            const scaledIngredient = scaleIngredient(ingredient, currentPortions / 4);
            addOrUpdateShoppingList(scaledIngredient, false);
        } else {
            console.log(`"${ingredient}" is already in the fridge and was not added to the shopping list.`);
        }
    });
}

/**
 * Calculates cooking statistics based on the recipes in the weekly meal plan.
 */
function calculateCookingStatistics() {
        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        const statistics = {
            totalRecipes: 0,
            vegetarian: 0,
            vegan: 0,
            dessert:0,
            international: 0
        };

        days.forEach(day => {
            const recipeContainer = document.getElementById(`${day}-recipes`);
            const recipes = Array.from(recipeContainer.children);

            recipes.forEach(recipe => {
                statistics.totalRecipes += 1;

                const allCategories = recipe.getAttribute('data-allCategories')?.split(",") || [];

                if (allCategories.includes('Vegetarian')) {
                    statistics.vegetarian += 1;
                }
                if (allCategories.includes('Vegan')) {
                    statistics.vegan += 1;
                }
                if (allCategories.includes('Dessert')) {
                    statistics.dessert += 1;
                }
                if (allCategories.includes('International')) {
                    statistics.international += 1;
                }
            });
        });

        displayCookingStatistics(statistics);
    }

/**
 * Displays the cooking statistics in a bar chart.
 * @param {Object} statistics - An object containing the calculated cooking statistics.
 */
function displayCookingStatistics(statistics) {
    const ctx = document.getElementById('statistics-chart').getContext('2d');
    if (window.cookingChart) window.cookingChart.destroy();

    window.cookingChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Total', 'Vegetarian', 'Vegan', 'Dessert', 'International'],
            datasets: [{
                label: 'Number of Recipes',
                data: [
                    statistics.totalRecipes,
                    statistics.vegetarian,
                    statistics.vegan,
                    statistics.dessert,
                    statistics.international,
                ],
                backgroundColor: ['#64b5f6', '#81c784', '#ffb74d', '#004d40', '#4fc3f7']
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: true,
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 32,
                    ticks: {
                        stepSize: 1,
                    }
                }
            }
        }
    });
}

/**
 * Opens the statistics modal and calculates the cooking statistics.
 */
function openStatisticsModal() {
    const statisticsModal = document.getElementById('statistics-modal');
    statisticsModal.classList.remove('hidden');
    statisticsModal.style.display = 'flex';
    calculateCookingStatistics();
}

/**
 * Closes the statistics modal.
 */
function closeStatisticsModal() {
    const statisticsModal = document.getElementById('statistics-modal');
    statisticsModal.classList.add('hidden');
    statisticsModal.style.display = 'none';
}

// Array to store ingredients that are currently in the fridge
let fridgeIngredients = [];


/**
 * Filters recipes based on the ingredients currently available in the fridge
 * and displays the matching recipes in the fridge recipe container.
 */
function filterRecipesByIngredients() {
    const inputIngredients = fridgeIngredients.map(ingredient => ingredient.toLowerCase());
    const recipesContainer = document.getElementById("fridge-recipes");
    recipesContainer.innerHTML = ""; // Clear previous recipe results

    const uniqueRecipes = recipes
        .map(recipe => {
            const recipeIngredients = recipe.ingredients.map(ing => ing.toLowerCase());
            const matchedIngredients = inputIngredients.filter(ing =>
                recipeIngredients.some(recipeIng => recipeIng.includes(ing))
            );
            const missingIngredients = recipeIngredients.filter(ing =>
                !inputIngredients.some(inputIng => ing.includes(inputIng))
            );

            return {
                ...recipe,
                matchCount: matchedIngredients.length,
                missingIngredients: missingIngredients.map(ing => capitalize(ing)), // Capitalize missing ingredients
                totalIngredients: recipeIngredients.length,
            };
        })
        .filter(recipe => recipe.matchCount > 0)
        .reduce((acc, current) => {
            const alreadyExists = acc.some(recipe => recipe.name === current.name);
            if (!alreadyExists) {
                acc.push(current);
            }
            return acc;
        }, [])
        .sort((a, b) => b.matchCount - a.matchCount || a.totalIngredients - b.totalIngredients);

    if (uniqueRecipes.length === 0) {
        const noResults = document.createElement("p");
        noResults.textContent = "No matching recipes found.";
        recipesContainer.appendChild(noResults);
    } else {
        uniqueRecipes.forEach(recipe => {
            const recipeElement = document.createElement("div");
            recipeElement.className = "recipe-entry";
            recipeElement.innerHTML = `
                <h4>${escapeHtml(recipe.name)}</h4>
                <p>${recipe.matchCount} of ${recipe.totalIngredients} ingredients available</p>
                <p><strong>Missing ingredients:</strong> ${escapeHtml(recipe.missingIngredients.join(", "))}</p>
                <button class="add-to-shopping-list-button" >Add missing ingredients to shopping list</button>
            `;
            recipeElement.querySelector('.add-to-shopping-list-button').addEventListener('click', event => {
                event.stopPropagation();
                addMissingIngredientsToShoppingList(recipe.missingIngredients);
            });
            recipeElement.addEventListener('click', () => openMealPlanWithRecipe(recipe.name)); // Open the planner only when the recipe is clicked
            recipesContainer.appendChild(recipeElement);
        });
    }
}
function addMissingIngredientsToShoppingList(missingIngredients) {
    const ingredientList = Array.isArray(missingIngredients) ? missingIngredients : missingIngredients.split(",").map(ing => ing.trim());
    ingredientList.forEach(ingredient => addOrUpdateShoppingList(ingredient, false));
    alert("Missing ingredients were added to the shopping list.");
}

/**
 * Toggles the visibility of the fridge popup
 */
function toggleFridge() {
    const fridgePopup = document.getElementById('fridge-popup');
    if (fridgePopup.style.display === 'block') {
        fridgePopup.style.display = 'none';
    } else {
        fridgePopup.style.display = 'block';
    }
}

/**
 * Updates the list of filtered recipes based on the current fridge ingredients
 */
function updateFilteredRecipes() {
    filterRecipesByIngredients();
}

/**
 * Prompts the user to input an ingredient and adds it to the fridge ingredient list
 */
function addFridgeItem() {
    const ingredient = prompt("Add ingredient:");
    if (ingredient && ingredient.trim()) {
        fridgeIngredients.push(ingredient.trim());
        updateFridgeList();
        updateFilteredRecipes();
    }
}

/**
 * Removes an ingredient from the fridge ingredient list by index
 *
 * @param index index of the ingredient to remove from the fridge ingredient list
 */
function removeFridgeItem(index) {
    fridgeIngredients.splice(index, 1);
    updateFridgeList();
    updateFilteredRecipes();
}

/**
 * Updates the list of fridge ingredients displayed in the fridge popup
 */
function updateFridgeList() {
    const fridgeList = document.getElementById("fridge-items");
    fridgeList.innerHTML = "";

    fridgeIngredients.forEach((ingredient, index) => {
        const li = document.createElement("li");
        li.textContent = ingredient;

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.onclick = () => {
            removeFridgeItem(index);
        };

        li.appendChild(deleteButton);
        fridgeList.appendChild(li);
    });

    updateFilteredRecipes();
}

/**
 * Makes the meal plan section visible, scrolls to it smoothly,
 * and automatically sets the recipe dropdown to the specified recipe
 *
 * @param recipeName name of the recipe to pre-select
 */
function openMealPlanWithRecipe(recipeName) {
    const mealPlan = document.getElementById('meal-plan');
    mealPlan.classList.remove('hidden');
    mealPlan.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const categoryDropdown = document.getElementById('recipe-category');
    categoryDropdown.value = "All Recipes";
    filterRecipesByCategory("All Recipes");

    const recipeDropdown = document.getElementById('recipe-name');
    recipeDropdown.value = recipeName;
    displayIngredients();
}


/**
 * Closes the fridge popup by setting its display style to 'none'.
 */
function closeFridgePopup() {
    const fridgePopup = document.getElementById('fridge-popup');
    fridgePopup.style.display = 'none'; // Hide popup
}

// Boolean flag to track whether the fridge popup is being dragged
let isDraggingFridge = false;
// Offset values to calculate the current position of the mouse
let offsetXFridge = 0;
let offsetYFridge = 0;
// Reference to the fridge popup element
const fridgePopup = document.getElementById('fridge-popup');

/**
 * Adds an event listener to the fridge popup to handle the start of dragging
 */
fridgePopup.addEventListener('mousedown', (e) => {
    if (e.target.closest('button, input, select, textarea, a, .recipe-entry')) return;
    const rect = fridgePopup.getBoundingClientRect();
    fridgePopup.style.transform = 'none';
    fridgePopup.style.left = rect.left + 'px';
    fridgePopup.style.top = rect.top + 'px';
    isDraggingFridge = true;
    offsetXFridge = e.clientX - fridgePopup.offsetLeft;
    offsetYFridge = e.clientY - fridgePopup.offsetTop;
    fridgePopup.style.cursor = 'grabbing';
});

/**
 * Adds an event listener to the document to handle the movement of the fridge popup
 */
document.addEventListener('mousemove', (e) => {
    if (isDraggingFridge) {
        fridgePopup.style.left = `${Math.max(0, Math.min(window.innerWidth - fridgePopup.offsetWidth, e.clientX - offsetXFridge))}px`;
        fridgePopup.style.top = `${Math.max(0, Math.min(window.innerHeight - fridgePopup.offsetHeight, e.clientY - offsetYFridge))}px`;
    }
});

/**
 * Adds an event listener to the document to handle the end of dragging
 */
document.addEventListener('mouseup', () => {
    isDraggingFridge = false;
    fridgePopup.style.cursor = 'move';
});


/**
 * Adds an empty ingredient input row in the custom recipe form.
 */
function addCustomIngredient() {
    const ingredientsList = document.getElementById("custom-ingredients-list");
    const li = document.createElement("li");
    li.className = "ingredient-row";
    li.innerHTML = `
        <input type="text" class="custom-ingredient" placeholder="Ingredient">
        <input type="text" class="custom-amount" placeholder="Amount (e.g. 200 g)">
        <button class="delete-button" onclick="removeCustomIngredient(this)">Delete</button>
    `;
    ingredientsList.appendChild(li);
}

/**
 * Removes an ingredient input row in the custom recipe form.
 * @param {HTMLElement} button - The button element clicked to remove the row.
 */
function removeCustomIngredient(button) {
    const li = button.parentElement;
    li.remove();
}

/**
 * Collects and submits the custom recipe data.
 */
async function submitCustomRecipe() {
    const value = id => document.getElementById(id).value.trim();
    const name = value('custom-title');
    const category = value('custom-category');
    const mealType = value('custom-mealtime').toLowerCase();
    const preparationTime = value('custom-preparation-time');
    const difficulty = value('custom-difficulty');
    const ingredients = Array.from(document.querySelectorAll('#custom-ingredients-list .ingredient-row')).map(row => {
        const ingredient = row.querySelector('.custom-ingredient').value.trim();
        const amount = row.querySelector('.custom-amount').value.trim();
        return ingredient && amount ? amount + ' ' + ingredient : '';
    });
    const preparationSteps = Array.from(document.querySelectorAll('.step-description')).map(el => el.value.trim());
    const nutrientKeys = ['calories', 'proteins', 'carbs', 'fats'];
    const nutrients = Object.fromEntries(nutrientKeys.map(key => [key, Number(value('custom-' + key) || 0)]));
    const file = document.getElementById('custom-image').files[0];
    if (!name || !category || !mealType || !preparationTime || !difficulty || !ingredients.length ||
        ingredients.some(x => !x) || !preparationSteps.length || preparationSteps.some(x => !x) || !file) {
        alert('Please complete all required fields.');
        return;
    }
    if (recipes.some(recipe => recipe.name.toLowerCase() === name.toLowerCase())) {
        alert('A recipe with this name already exists.');
        return;
    }
    if (Object.values(nutrients).some(x => !Number.isFinite(x) || x < 0)) {
        alert('Please enter valid, non-negative nutritional values.');
        return;
    }
    if (file.type !== 'image/jpeg' || file.size > 2 * 1024 * 1024) {
        alert('Please choose a JPEG image no larger than 2 MB.');
        return;
    }

    try {
        const image = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
        const payload = {
            name, mealType, categories: [...new Set(['All Recipes', category])],
            preparationTime, difficulty, ingredients, preparationSteps, nutrients, image
        };
        if (demoMode) {
            customDemoRecipes.push(payload);
        } else {
            const response = await fetch('/api/recipes', {
                method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload)
            });
            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                throw new Error(data.error || 'HTTP ' + response.status);
            }
        }
        if (!(await loadRecipes())) return;
        navigateToMealPlan();
        document.getElementById('meal-type').value = mealType;
        updateTimeOptions();
        openMealPlanWithRecipe(name);
        alert('Recipe added successfully!');
    } catch (error) {
        console.error('Error adding recipe:', error);
        alert('Could not save the recipe. ' + (error.message || ''));
    }
}

/**
 * Adds a new step to the preparation steps list.
 */
function addStep() {
    const stepsList = document.getElementById("preparation-steps-list");
    const stepCount = stepsList.children.length + 1;

    const li = document.createElement("li");
    li.className = "step-row";
    li.innerHTML = `
        <span class="step-number">${stepCount}</span>
        <textarea class="step-description" placeholder="Describe the step..."></textarea>
        <button onclick="removeStep(this)" class="delete-button">Delete</button>
    `;
    stepsList.appendChild(li);
}

/**
 * Removes a step from the preparation steps list.
 * @param {HTMLElement} button - The button element clicked to remove the step.
 */
function removeStep(button) {
    const li = button.parentElement;
    li.remove();
    updateStepNumbers();
}

/**
 * Updates the step numbers in the preparation steps list.
 */
function updateStepNumbers() {
    const stepsList = document.getElementById("preparation-steps-list");
    const steps = stepsList.children;

    for (let i = 0; i < steps.length; i++) {
        steps[i].querySelector('.step-number').textContent = i + 1;
    }
}

/**
 * Navigates to the custom recipe form section.
 */
function navigateToCustomRecipeForm() {
    document.getElementById("meal-plan").classList.add("hidden");
    const customRecipeForm = document.getElementById("custom-recipe-form");
    customRecipeForm.classList.remove("hidden");
    customRecipeForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

/**
 * Navigates back to the meal plan section.
 */
function navigateToMealPlan() {
    const mealPlan = document.getElementById("meal-plan");
    document.getElementById("custom-recipe-form").classList.add("hidden");
    mealPlan.classList.remove("hidden");
    mealPlan.scrollIntoView({ behavior: "smooth", block: "start" });
}

/**
 * Adds or updates an ingredient in the shopping list.
 * @param {string} ingredient - The ingredient to be added or updated in the shopping list.
 */
function addOrUpdateShoppingList(ingredient, isFromFridge = false) {
    // Skip adding to the shopping list if the ingredient comes from the fridge
    if (isFromFridge) {
        console.warn(`"${ingredient}" is from the fridge list and was not added to the shopping list.`);
        return;
    }

    const shoppingList = document.getElementById('shopping-list-items');
    const quantityPattern = /^\s*(\d+(\.\d+)?)(\s*(kg|ml|g|l|tsp|tbsp|packets?|cans?|sprigs?|pinch(?:es)?|slices?|sheets?|cups?)(?=\s|$))?/i;
    const match = ingredient.match(quantityPattern);

    // Extract the quantity, unit, and name of the ingredient
    let quantity = match && match[1] ? parseFloat(match[1]) : null;
    let unit = match && match[4] ? match[4].toLowerCase().trim() : "";
    let name = ingredient.replace(quantityPattern, '').trim();

    // Capitalize the first letter of the ingredient name
    name = name.charAt(0).toUpperCase() + name.slice(1);

    // Normalize units (e.g., convert "kg" to "g", "l" to "ml")
    if (unit) {
        switch (unit) {
            case 'kg':
                quantity *= 1000;
                unit = 'g';
                break;
            case 'l':
                quantity *= 1000;
                unit = 'ml';
                break;
        }
    }

    // Check if the ingredient already exists in the shopping list
    const existingItem = Array.from(shoppingList.children).find(li => {
        const itemNameElement = li.querySelector('.item-name');
        const itemUnitElement = li.querySelector('.item-unit');

        if (!itemNameElement) return false;

        const itemName = itemNameElement.textContent.trim().toLowerCase();
        const itemUnit = itemUnitElement ? itemUnitElement.textContent.trim().toLowerCase() : null;

        return itemName === name.toLowerCase() && (itemUnit || "") === unit;
    });

    if (existingItem) {
        // Update the quantity if the ingredient already exists
        const currentQuantityElement = existingItem.querySelector('.item-quantity');
        if (currentQuantityElement && quantity !== null) {
            const currentQuantity = parseFloat(currentQuantityElement.textContent);
            const newQuantity = (currentQuantity + quantity).toFixed(2);
            currentQuantityElement.textContent = newQuantity;
        }
    } else {
        // Add the ingredient as a new item if it does not exist
        const li = document.createElement('li');
        if (quantity !== null) {
            li.innerHTML = `
                <input type="checkbox"> 
                <span class="item-quantity">${escapeHtml(quantity)}</span> 
                <span class="item-unit">${escapeHtml(unit)}</span> 
                <span class="item-name">${escapeHtml(name)}</span>`;
        } else {
            li.innerHTML = `
                <input type="checkbox"> 
                <span class="item-name">${escapeHtml(name)}</span>`;
        }
        shoppingList.appendChild(li);
    }
}

/**
 * This function creates calendar events for each day's recipes, based on the
 * selected start date and recipes added to the weekly calendar. The ICS file
 * can be imported into calendar applications like Google Calendar or Outlook.
 */
function exportToCalendar() {
    const weekStartDateInput = document.getElementById("week-start").value;
    if (!weekStartDateInput) {
        alert("Please select a week start date.");
        return;
    }

    const weekStartDate = new Date(weekStartDateInput + "T12:00:00Z");
    const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    const icsText = value => String(value).replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/;/g, '\\;').replace(/,/g, '\\,');
    let calendarData = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//SnackStack//Weekly Meal Planner//EN\nCALSCALE:GREGORIAN\n";

    daysOfWeek.forEach((day, index) => {
        const dayRecipes = Array.from(document.getElementById(`${day}-recipes`).children);
        const currentDayDate = new Date(weekStartDate);
        currentDayDate.setUTCDate(currentDayDate.getUTCDate() + index); // Add days to the start date

        dayRecipes.forEach((recipe, recipeIndex) => {
            const recipeName = recipe.getAttribute("data-name");
            const recipeTime = recipe.getAttribute("data-time") || "05:00";


            const formattedDate = currentDayDate.toISOString().slice(0, 10).replace(/-/g, ""); // YYYYMMDD
            const formattedTime = recipeTime.padStart(5, '0').replace(":", "") + "00"; // HHMMSS

            calendarData += `BEGIN:VEVENT\n`;
            calendarData += `UID:${day}-${recipeIndex}-${Date.now()}@example.com\n`;
            calendarData += `SUMMARY:Meal: ${icsText(recipeName)}\n`;
            calendarData += `DESCRIPTION:Cook ${icsText(recipeName)} on ${currentDayDate.toLocaleDateString("en-GB", {timeZone:"UTC"})}.\n`;
            calendarData += `DTSTAMP:${new Date().toISOString().replace(/[-:]/g,"").split(".")[0]}Z\n`;
            calendarData += `DTSTART:${formattedDate}T${formattedTime}\n`;
            calendarData += `DTEND:${formattedDate}T${formattedTime}\n`;
            calendarData += `END:VEVENT\n`;
        });
    });

    calendarData += "END:VCALENDAR\n";
    calendarData = calendarData.replace(/\n/g, "\r\n");


    const blob = new Blob([calendarData], { type: "text/calendar" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "weekly-calendar.ics";
    link.click();
    URL.revokeObjectURL(url);

    alert("Your weekly calendar was exported successfully!");
}


/**
 * Array of daily challenges to display in the popup.
 */
    const challenges = [
        {
            text: "In the mood for a holiday? Cook 3 international dishes of your choice this week.",
            recommendation: "Spanish Paella"
        },
        {
            text: "Try something new: cook dishes you have never tried before.",
            recommendation: "Bibimbap"
        },
        {
            text: "Weekend treat: bake a dessert of your choice.",
            recommendation: "Tiramisu"
        },
        {
            text: "Try our vegan and vegetarian dishes.",
            recommendation: "Mediterranean Vegetable Lasagne"
        },
        {
            text: "Make the most of leftovers: find tasty recipes using ingredients you already have.",
            recommendation: "Leftover Vegetable Skillet"
        },
        {
            text: "Movie night: make a delicious quick snack.",
            recommendation: "Nachos with Cheese Sauce"
        },
        {
            text: "One-pot wonder: minimize the washing-up.",
            recommendation: "Chili sin Carne"
        },
        {
            text: "TikTok trend: is it worth the hype?",
            recommendation: "Turkish Pasta"
        },
        {
            text: "Five-ingredient challenge: cook a dish with only five main ingredients.",
            recommendation: "Tomato Soup"
        },
        {
            text: "Meal prep marathon: cook a dish to enjoy over several days.",
            recommendation: "Lasagne"
        },
        {
            text: "Regional delight: enjoy a taste of home.",
            recommendation: "Swabian Cheese Spaetzle"
        },
        {
            text: "30-minute wonder: cook a dish in 30 minutes or less.",
            recommendation: "Vegetable and Tofu Stir-Fry"
        },
        {
            text: "Zero-waste dinner: use what you already have.",
            recommendation: "Stale Bread Dumplings"
        },
        {
            text: "Cooking together: make a meal with friends.",
            recommendation: "Tapas Platter"
        },
        {
            text: "After-work favorite: an air fryer adventure.",
            recommendation: "Chicken Wings"
        }
    ];
function openMealPlanForRecipe(recipeName) {
    const mealPlan = document.getElementById('meal-plan');
    mealPlan.classList.remove('hidden');
    mealPlan.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Set category to "All Recipes" and filter recipes
    const categoryDropdown = document.getElementById('recipe-category');
    categoryDropdown.value = "All Recipes";
    filterRecipesByCategory("All Recipes");

    // Wait for the recipe dropdown to populate
    setTimeout(() => {
        const recipeDropdown = document.getElementById('recipe-name');
        const recipeOption = Array.from(recipeDropdown.options).find(option => option.value === recipeName);

        if (recipeOption) {
            recipeDropdown.value = recipeName;
            displayIngredients(); // Update ingredients for the selected recipe
        } else {
            console.error(`Recipe "${recipeName}" was not found.`);
            alert(`Recipe "${recipeName}" is currently unavailable.`);
        }
    }, 100); // Delay to ensure the dropdown is updated
}

function showChallengePopup() {
    const randomIndex = Math.floor(Math.random() * challenges.length);
    const selectedChallenge = challenges[randomIndex];

    const challengePopup = document.getElementById('challenge-popup');
    const challengeTextElement = document.getElementById('challenge-text');


    challengeTextElement.innerHTML = `
        ${selectedChallenge.text} Our recommendation: 
        <a href="#" id="recommendation-link"
           onclick="openMealPlanForRecipe('${selectedChallenge.recommendation}'); ">
           ${selectedChallenge.recommendation}
        </a>.
    `;

    // Show popup
    challengePopup.style.display = 'block';
}


/**
 * Closes the challenge popup by hiding it.
 */
function closeChallengePopup() {
    const challengePopup = document.getElementById('challenge-popup'); // Get the popup element
    challengePopup.style.display = 'none'; // Hide the popup
}

// Variables to track the dragging state of the popup
let isDragging = false; // Indicates whether the popup is being dragged
let offsetX = 0; // X-offset of the mouse relative to the popup
let offsetY = 0; // Y-offset of the mouse relative to the popup

const challengePopup = document.getElementById('challenge-popup'); // Get the popup element

/**
 * Starts the dragging process for the challenge popup.
 */
challengePopup.addEventListener('mousedown', (e) => {
    if (e.target.closest('button, input, select, textarea, a')) return;
    const rect = challengePopup.getBoundingClientRect();
    challengePopup.style.right = 'auto';
    challengePopup.style.bottom = 'auto';
    challengePopup.style.left = rect.left + 'px';
    challengePopup.style.top = rect.top + 'px';
    isDragging = true; // Set dragging state to true
    offsetX = e.clientX - challengePopup.offsetLeft; // Calculate X-offset
    offsetY = e.clientY - challengePopup.offsetTop; // Calculate Y-offset
    challengePopup.style.cursor = 'grabbing'; // Change cursor to indicate dragging
});

/**
 * Updates the position of the challenge popup while dragging.
 */
document.addEventListener('mousemove', (e) => {
    if (isDragging) {
        // Update the position of the popup
        challengePopup.style.left = `${Math.max(0, Math.min(window.innerWidth - challengePopup.offsetWidth, e.clientX - offsetX))}px`;
        challengePopup.style.top = `${Math.max(0, Math.min(window.innerHeight - challengePopup.offsetHeight, e.clientY - offsetY))}px`;
    }
});

/**
 * Stops the dragging process for the challenge popup.
 */
document.addEventListener('mouseup', () => {
    isDragging = false; // Set dragging state to false
    challengePopup.style.cursor = 'move'; // Restore cursor to default move icon
});


/**
 * Opens the "How To Use Website" popup. This popup can only be opened
 * through this function, ensuring it is not displayed accidentally.
 */
function openHowToUsePopup() {
    const howToUsePopup = document.getElementById("how-to-use-popup");
    howToUsePopup.style.display = "flex";
}

/**
 * Closes the "How To Use Website" popup.
 */
function closeHowToUsePopup() {
    const howToUsePopup = document.getElementById("how-to-use-popup");
    howToUsePopup.style.display = "none";
}


/**
 * Handles recipe search functionality.
 * Filters recipes by the user's input, displays matching results in a dropdown,
 * and allows selection to populate fields and display recipe details.
 */
/**
 * Handles recipe search functionality.
 * Filters recipes by the user's input, displays matching results in a dropdown,
 * and allows selection to populate fields and display recipe details.
 */
document.getElementById('search-recipe').addEventListener('input', function (event) {
    const searchQuery = event.target.value.toLowerCase().trim();
    const resultsList = document.getElementById('search-results');

    // Clear previous results
    resultsList.innerHTML = '';

    // Hide results if query is empty
    if (searchQuery === '') {
        resultsList.style.display = 'none';
        return;
    }

    // Filter recipes
    const matchingRecipes = recipes.filter(recipe => {
        const matchesName = recipe.name.toLowerCase().includes(searchQuery);
        const matchesDifficulty = ['easy', 'medium', 'hard'].includes(searchQuery) &&
            recipe.difficulty.toLowerCase() === searchQuery;
        const matchesPreparationTime = recipe.preparationTime.toLowerCase().includes(searchQuery);

        // Return true if any of the conditions match
        return matchesName || matchesDifficulty || matchesPreparationTime;
    });

    // Display results
    if (matchingRecipes.length > 0) {
        resultsList.style.display = 'block';

        matchingRecipes.forEach(recipe => {
            const listItem = document.createElement('li');
            listItem.textContent = `${recipe.name} (Difficulty: ${recipe.difficulty}, Time: ${recipe.preparationTime})`;

            // Populate fields on click
            listItem.addEventListener('click', function () {
                document.getElementById('search-recipe').value = recipe.name;
                resultsList.style.display = 'none';

                openMealPlanWithRecipe(recipe.name);
            });

            resultsList.appendChild(listItem);
        });
    } else {
        resultsList.style.display = 'none';
    }
});

/**
 * Displays an informational popup with instructions for correct ingredient input
 */
function showInfo() {
    // Informational text for the popup
    const infoText = `
    <h3>Ingredient Guidelines:</h3>
    <p>Use consistent quantities and units so the shopping list can combine ingredients correctly.</p>
    <ol>
        <li><strong>Solid ingredients in g:</strong><br>
        For example, flour, sugar, butter, baking powder, cocoa powder, vegetables, pasta, fruit, tomato paste and yogurt. Enter lemons and avocados by count.</li>
        <li><strong>Liquid ingredients in ml:</strong><br>
        For example, milk, oil, ketchup and vegetable stock.</li>
        <li><strong>Special cases:</strong><br>
        Enter onions, garlic cloves and eggs by count, for example "2 onions" or "2 garlic cloves".</li>
    </ol>
    <p><strong>Image format:</strong> Upload a JPEG image.</p>
    `;

    // Create a popup container
    const infoPopup = document.createElement('div');
    infoPopup.style.position = 'fixed';
    infoPopup.style.top = '50%';
    infoPopup.style.left = '50%';
    infoPopup.style.transform = 'translate(-50%, -50%)';
    infoPopup.style.backgroundColor = '#fff';
    infoPopup.style.padding = '20px';
    infoPopup.style.borderRadius = '10px';
    infoPopup.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.2)';
    infoPopup.style.zIndex = '1000';
    infoPopup.style.maxWidth = '400px';
    infoPopup.style.overflowY = 'auto';

    // Add content and close button to the popup
    infoPopup.innerHTML = `
        ${infoText}
        <button onclick="this.parentElement.remove()" style="
            margin-top: 10px; 
            padding: 5px 10px; 
            background-color: #f44336; 
            color: white; 
            border: none; 
            cursor: pointer; 
            border-radius: 4px;">
            Close
        </button>
    `;
    // Append the popup to the document body
    document.body.appendChild(infoPopup);
}


window.addEventListener("load", async () => {
    if (await loadRecipes()) showChallengePopup();
});
