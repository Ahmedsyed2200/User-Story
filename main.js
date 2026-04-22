// DOM Elements
const listView = document.getElementById("list-view");
const editorView = document.getElementById("editor-view");
const storiesGrid = document.getElementById("stories-grid");

const createNewBtn = document.getElementById("create-new-btn");
const backBtn = document.getElementById("back-btn");
const saveBtn = document.getElementById("save-btn");

// Editor Form Elements

const storyNameInput = document.getElementById("story-name-input");
const asAInput = document.getElementById("as-a-input");
const iWantToInput = document.getElementById("i-want-to-input");
const soThatInput = document.getElementById("so-that-input");
const importanceSelect = document.getElementById("importance-select");
const estimateInput = document.getElementById("estimate-input");
const criteriaList = document.getElementById("criteria-list");
const addCriteriaBtn = document.getElementById("add-criteria-btn");

const criteriaTemplate = document.getElementById("criteria-template");

// State
let stories = JSON.parse(localStorage.getItem("userStories")) || [];
let currentStoryId = null;

// Initialization
function init() {
  renderStoriesList();
  setupEventListeners();
}

function saveToLocalStorage() {
  localStorage.setItem("userStories", JSON.stringify(stories));
}

// Switch Views
function showListView() {
  editorView.classList.remove("active");
  listView.classList.add("active");
  renderStoriesList();
}

function showEditorView() {
  listView.classList.remove("active");
  editorView.classList.add("active");
}

// Rendering List
function renderStoriesList() {
  storiesGrid.innerHTML = "";

  if (stories.length === 0) {
    storiesGrid.innerHTML = "<p>No stories found. Create one!</p>";
    return;
  }

  stories.forEach((story) => {
    const card = document.createElement("div");
    card.className = "story-preview-card";
    card.innerHTML = `
            <h3>${escapeHTML(story.name)}</h3>
            <p><strong>As a</strong> ${escapeHTML(story.asA || "...")}</p>
            <div class="card-actions">
                <span class="badge ${story.importance.toLowerCase()}">${story.importance}</span>
                <span class="badge">${story.estimate ? story.estimate + " pts" : "Unestimated"}</span>
                <button class="delete-btn" title="Delete Story" data-id="${story.id}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>
        `;

    // Card click edits the story
    card.addEventListener("click", (e) => {
      if (e.target.closest(".delete-btn")) return; // Ignore delete click
      openEditor(story.id);
    });

    // Delete button click
    const deleteBtn = card.querySelector(".delete-btn");
    deleteBtn.addEventListener("click", () => {
      if (confirm("Are you sure you want to delete this story?")) {
        stories = stories.filter((s) => s.id !== story.id);
        saveToLocalStorage();
        renderStoriesList();
      }
    });

    storiesGrid.appendChild(card);
  });
}

// Editor Logic
function openEditor(id = null) {
  criteriaList.innerHTML = ""; // Clear criteria

  if (id) {
    // Edit existing
    currentStoryId = id;
    const story = stories.find((s) => s.id === id);

    storyNameInput.value = story.name;
    asAInput.value = story.asA;
    iWantToInput.value = story.iWantTo;
    soThatInput.value = story.soThat;
    importanceSelect.value = story.importance;
    estimateInput.value = story.estimate;

    story.criteria.forEach((c) => addCriteriaField(c));
  } else {
    // Create new
    currentStoryId = Date.now().toString();
    let newCount = stories.length + 1;
    let defaultName = `User Story ${newCount}`;

    storyNameInput.value = defaultName;
    asAInput.value = "";
    iWantToInput.value = "";
    soThatInput.value = "";
    importanceSelect.value = "Medium";
    estimateInput.value = "";

    addCriteriaField(""); // Add one empty field
  }

  showEditorView();
}

function addCriteriaField(value = "") {
  const clone = criteriaTemplate.content.cloneNode(true);
  const item = clone.querySelector(".criteria-item");
  const input = clone.querySelector(".criteria-input");
  const removeBtn = clone.querySelector(".remove-criteria-btn");

  input.value = value;

  // Auto-resize logic
  const handleResize = (el) => {
    el.style.height = "auto";
    el.style.height = el.scrollHeight + "px";
  };

  input.addEventListener("input", () => handleResize(input));

  removeBtn.addEventListener("click", () => {
    item.remove();
  });

  criteriaList.appendChild(item);

  // Initial resize after it's added to DOM
  if (value) {
    setTimeout(() => handleResize(input), 0);
  }
}

function saveStory() {
  // Gather data
  const criteriaInputs = criteriaList.querySelectorAll(".criteria-input");
  const criteriaVals = Array.from(criteriaInputs)
    .map((input) => input.value.trim())
    .filter((val) => val !== "");

  const storyData = {
    id: currentStoryId,
    name: storyNameInput.value.trim() || "Untitled Story",
    asA: asAInput.value.trim(),
    iWantTo: iWantToInput.value.trim(),
    soThat: soThatInput.value.trim(),
    importance: importanceSelect.value,
    estimate: estimateInput.value.trim(),
    criteria: criteriaVals,
  };

  // Find if exists
  const existingIndex = stories.findIndex((s) => s.id === currentStoryId);
  if (existingIndex >= 0) {
    stories[existingIndex] = storyData;
  } else {
    stories.push(storyData);
  }

  saveToLocalStorage();
  showListView();
}

// Utility
function escapeHTML(str) {
  return str.replace(
    /[&<>'"]/g,
    (tag) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;",
      })[tag] || tag,
  );
}

// Event Listeners
function setupEventListeners() {
  createNewBtn.addEventListener("click", () => openEditor());
  backBtn.addEventListener("click", showListView);
  saveBtn.addEventListener("click", saveStory);
  addCriteriaBtn.addEventListener("click", () => addCriteriaField());
}

// Run
init();
