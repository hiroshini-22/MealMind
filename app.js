
// MEALMIND - Smart Meal Recommendation System

const loginPage = document.getElementById("loginPage");
const mainApp = document.getElementById("mainApp");
const loginForm = document.getElementById("loginForm");
const logoutBtn = document.getElementById("logoutBtn");

const foodForm = document.getElementById("foodForm");
const foodList = document.getElementById("foodList");

const searchFood = document.getElementById("searchFood");
const filterCategory = document.getElementById("filterCategory");

const pickBtn = document.getElementById("pickBtn");
const recommendCategory = document.getElementById("recommendCategory");
const recommendResult = document.getElementById("recommendResult");

let foods = JSON.parse(localStorage.getItem("mealmindFoods")) || [];
let pickedCount = Number(localStorage.getItem("mealmindPicked")) || 0;
let currentUser = localStorage.getItem("mealmindUser") || "";

// Save food data
function saveFoods() {
    localStorage.setItem("mealmindFoods", JSON.stringify(foods));
    localStorage.setItem("mealmindPicked", pickedCount);
}

// LOGIN
function showApp(email) {
    currentUser = email;
    localStorage.setItem("mealmindUser", email);

    loginPage.classList.add("hidden");
    mainApp.classList.remove("hidden");

    document.getElementById("welcomeUser").textContent =
        "Welcome, " + email;

    renderFoods();
}

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    if (!email || password.length < 4) {
        alert("Please enter a valid email and a password of at least 4 characters.");
        return;
    }

    showApp(email);
});

// LOGOUT
logoutBtn.addEventListener("click", function () {
    localStorage.removeItem("mealmindUser");
    currentUser = "";

    mainApp.classList.add("hidden");
    loginPage.classList.remove("hidden");
    loginForm.reset();
});

// ADD FOOD
foodForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const food = {
        id: Date.now(),
        name: document.getElementById("foodName").value.trim(),
        category: document.getElementById("foodCategory").value,
        price: Number(document.getElementById("foodPrice").value),
        tag: document.getElementById("foodTag").value,
        favourite: false
    };

    if (!food.name) return;

    foods.push(food);
    saveFoods();
    renderFoods();
    foodForm.reset();

    alert("Food added successfully!");
});

// DISPLAY FOOD
function renderFoods() {
    const search = searchFood.value.toLowerCase();
    const category = filterCategory.value;

    const filteredFoods = foods.filter(food => {
        const matchesName = food.name.toLowerCase().includes(search);
        const matchesCategory =
            category === "All" || food.category === category;

        return matchesName && matchesCategory;
    });

    foodList.innerHTML = "";

    if (filteredFoods.length === 0) {
        foodList.innerHTML = "<p>No food items found. Add a meal to get started.</p>";
    }

    filteredFoods.forEach(food => {
        const card = document.createElement("article");
        card.className = "food-card";

        const heading = document.createElement("h3");
        heading.textContent = food.name;

        const categoryText = document.createElement("p");
        categoryText.textContent = "Category: " + food.category;

        const priceText = document.createElement("p");
        priceText.textContent = "Price: ₹" + food.price;

        const tagText = document.createElement("p");
        tagText.textContent = "Tag: " + food.tag;

        const actions = document.createElement("div");
        actions.className = "food-actions";

        const favouriteButton = document.createElement("button");
        favouriteButton.className = "fav-btn";
        favouriteButton.textContent = food.favourite ? "♥ Saved" : "♡ Favourite";
        favouriteButton.addEventListener("click", () => toggleFavourite(food.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteFood(food.id));

        actions.append(favouriteButton, deleteButton);
        card.append(heading, categoryText, priceText, tagText, actions);
        foodList.appendChild(card);
    });

    updateStats();
}

// FAVOURITES
function toggleFavourite(id) {
    const food = foods.find(item => item.id === id);

    if (!food) return;

    food.favourite = !food.favourite;
    saveFoods();
    renderFoods();
}

// DELETE FOOD
function deleteFood(id) {
    if (!confirm("Are you sure you want to delete this food?")) return;

    foods = foods.filter(item => item.id !== id);
    saveFoods();
    renderFoods();
}

// DASHBOARD
function updateStats() {
    document.getElementById("totalMeals").textContent = foods.length;

    document.getElementById("favouriteMeals").textContent =
        foods.filter(food => food.favourite).length;

    document.getElementById("pickedMeals").textContent = pickedCount;
}

// SEARCH AND FILTER
searchFood.addEventListener("input", renderFoods);
filterCategory.addEventListener("change", renderFoods);

// RANDOM MEAL RECOMMENDATION
pickBtn.addEventListener("click", function () {
    const category = recommendCategory.value;

    const candidates = foods.filter(food =>
        category === "All" || food.category === category
    );

    if (candidates.length === 0) {
        recommendResult.textContent =
            "No meals available in this category. Please add some food first.";
        return;
    }

    const randomIndex = Math.floor(Math.random() * candidates.length);
    const selectedFood = candidates[randomIndex];

    pickedCount++;
    saveFoods();
    updateStats();

    recommendResult.innerHTML = "";

    const title = document.createElement("h3");
    title.textContent = "🍽️ " + selectedFood.name;

    const details = document.createElement("p");
    details.textContent =
        selectedFood.category + " | ₹" + selectedFood.price +
        " | " + selectedFood.tag;

    recommendResult.append(title, details);
});

// RESTORE LOGIN SESSION
if (currentUser) {
    showApp(currentUser);
} else {
    loginPage.classList.remove("hidden");
    mainApp.classList.add("hidden");
}

