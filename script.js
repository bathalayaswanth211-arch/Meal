const $ = (s) => document.querySelector(s);

// Centralized ThemealDB endpoints
const MealDB = {
  base: 'https://www.themealdb.com/api/json/v1/1',
  categories: (/* no params */) => `${'https://www.themealdb.com/api/json/v1/1'}/categories.php`,
  searchByName: (foodName) => `${'https://www.themealdb.com/api/json/v1/1'}/search.php?s=${encodeURIComponent(foodName)}`,
  lookupById: (id) => `${'https://www.themealdb.com/api/json/v1/1'}/lookup.php?i=${id}`,
  filterByCategory: (category) => `${'https://www.themealdb.com/api/json/v1/1'}/filter.php?c=${encodeURIComponent(category)}`,
};


const els = {
  drawer: $('#drawer'), menuBtn: $('#menuBtn'), closeBtn: $('#closeBtn'),
  catList: $('#catList'), catGrid: $('#catGrid'),
  searchInput: $('#searchInput'), searchBtn: $('#searchBtn'),
  mealsSection: $('#mealsSection'), mealsGrid: $('#mealsGrid'),
  catInfo: $('#catInfo'), mealDetail: $('#mealDetail'),
  crumb: $('#crumb'), categoriesSection: $('#categoriesSection'),
};

const get = (url) => fetch(url).then(r => r.json());

// Drawer
els.menuBtn.onclick = () => els.drawer.classList.add('open');
els.closeBtn.onclick = () => els.drawer.classList.remove('open');

// Load categories
async function loadCategories() {
  const { categories } = await get(MealDB.categories());

  els.catGrid.innerHTML = categories.map(c => `
    <div class="card" data-cat="${c.strCategory}">
      <span class="tag">${c.strCategory.toUpperCase()}</span>
      <img src="${c.strCategoryThumb}" alt="${c.strCategory}" />
    </div>
  `).join('');
  els.catList.innerHTML = categories.map(c => `<li data-cat="${c.strCategory}">${c.strCategory}</li>`).join('');

  document.querySelectorAll('[data-cat]').forEach(el => {
    el.onclick = () => {
      const cat = el.dataset.cat;
      const meta = categories.find(c => c.strCategory === cat);
      showCategory(cat, meta.strCategoryDescription);
      els.drawer.classList.remove('open');
    };
  });
}



async function showCategory(cat, desc) {
  resetViews();
  els.catInfo.classList.remove('hidden');
  els.catInfo.innerHTML = `<h3>${cat}</h3><p>${desc}</p>`;
  const { meals } = await get(MealDB.filterByCategory(cat));

  renderMeals(meals || []);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function searchMeals(q) {
  if (!q.trim()) return;
  resetViews();
  const { meals } = await get(MealDB.searchByName(q));

  renderMeals(meals || []);
}

function renderMeals(meals) {
  els.mealsSection.classList.remove('hidden');
  if (!meals.length) {
    els.mealsGrid.innerHTML = '<p>No meals found.</p>';
    return;
  }
  els.mealsGrid.innerHTML = meals.map(m => `
    <div class="card meal-card" data-id="${m.idMeal}">
      <img src="${m.strMealThumb}" alt="${m.strMeal}" />
      <div class="name">${m.strMeal}</div>
    </div>
  `).join('');
  els.mealsGrid.querySelectorAll('[data-id]').forEach(el => {
    el.onclick = () => showMeal(el.dataset.id);
  });
}

async function showMeal(id) {
  const { meals } = await get(MealDB.lookupById(id));

  const m = meals[0];
  resetViews();
  els.crumb.classList.remove('hidden');
  els.crumb.innerHTML = `🏠 » ${m.strMeal.toUpperCase()}`;
  els.mealDetail.classList.remove('hidden');

  const ingredients = [];
  const measures = [];
  for (let i = 1; i <= 20; i++) {
    const ing = m[`strIngredient${i}`];
    const mea = m[`strMeasure${i}`];
    if (ing && ing.trim()) {
      ingredients.push(ing.trim());
      if (mea && mea.trim()) {
        measures.push(mea.trim());
      }
    }
  }

  els.mealDetail.innerHTML = `
    <div class="meal-detail">
      <div class="detail-header">
        <span class="top-label">Meal Finder</span>
        <h3>MEAL DETAILS</h3>
      </div>

      <div class="detail-main">
        <div class="left-panel">
          <div class="image-panel">
            <img src="${m.strMealThumb}" alt="${m.strMeal}" />
          </div>

          <div class="measure-box">
            <h4>Measure:</h4>
            <div class="measure-list">
              ${measures.map(item => `<div class="measure-item">${item}</div>`).join('')}
            </div>
          </div>
        </div>

        <div class="info-panel">
          <h2>${m.strMeal}</h2>

          <div class="meta-grid">
            <div class="meta-item"><span>Category:</span>${m.strCategory}</div>
            ${m.strArea ? `<div class="meta-item"><span>Area:</span>${m.strArea}</div>` : ''}
            ${m.strSource ? `<div class="meta-item"><span>Source:</span><a href="${m.strSource}" target="_blank">${m.strSource}</a></div>` : ''}
            ${m.strTags ? `<div class="meta-item"><span>Tags:</span>${m.strTags}</div>` : ''}
          </div>

          <div class="ingredients-card">
            <h4>Ingredients</h4>
            <div class="ingredients-list">
              ${ingredients.map((ing, index) => `
                <div class="ingredient-badge">
                  <span class="ingredient-number">${index + 1}</span>
                  <span class="ingredient-text">${ing}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <div class="instructions">
        <h4>Instructions:</h4>
        <ol>${m.strInstructions.split(/\r?\n/).filter(line => line.trim()).map(line => `<li>${line.trim()}</li>`).join('')}</ol>
      </div>
    </div>
  `;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetViews() {
  els.catInfo.classList.add('hidden');
  els.mealDetail.classList.add('hidden');
  els.mealsSection.classList.add('hidden');
  els.crumb.classList.add('hidden');
}

els.searchBtn.onclick = () => searchMeals(els.searchInput.value);
els.searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') searchMeals(els.searchInput.value);
});

loadCategories();