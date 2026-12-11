const list = document.getElementById("list");
const statusMsg = document.getElementById("status");
const stats = document.getElementById("stats");
const form = document.getElementById("student-form");
const nameInput = document.getElementById("name");
const gradeInput = document.getElementById("grade");
const subjectInput = document.getElementById("subject");
const submitButton = form.querySelector("button");

const filterBar = document.createElement("div");
list.before(filterBar);

let students = [];
let subjects = [];
let currentFilter = "All";

async function loadStudents() {
  statusMsg.textContent = "Loading…";

  try {
    const [studentsRes, subjectsRes] = await Promise.all([
      fetch("students.json", { signal: AbortSignal.timeout(5000) }),
      fetch("subjects.json", { signal: AbortSignal.timeout(5000) })
    ]);

    if (!studentsRes.ok) throw new Error("HTTP " + studentsRes.status);
    if (!subjectsRes.ok) throw new Error("HTTP " + subjectsRes.status);

    students = await studentsRes.json();
    subjects = await subjectsRes.json();

    statusMsg.textContent = "";
    render();
  } catch (err) {
    statusMsg.textContent = "Could not load students.";
  }
}

function loadStudentsThen() {
  statusMsg.textContent = "Loading…";

  Promise.all([
    fetch("students.json", { signal: AbortSignal.timeout(5000) }),
    fetch("subjects.json", { signal: AbortSignal.timeout(5000) })
  ])
    .then(([studentsRes, subjectsRes]) => {
      if (!studentsRes.ok) throw new Error("HTTP " + studentsRes.status);
      if (!subjectsRes.ok) throw new Error("HTTP " + subjectsRes.status);
      return Promise.all([studentsRes.json(), subjectsRes.json()]);
    })
    .then(([studentsData, subjectsData]) => {
      students = studentsData;
      subjects = subjectsData;
      statusMsg.textContent = "";
      render();
    })
    .catch(() => {
      statusMsg.textContent = "Could not load students.";
    });
}

function renderFilters() {
  filterBar.replaceChildren();

  const options = ["All", ...subjects];

  options.forEach((subject) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = subject;
    button.addEventListener("click", () => {
      currentFilter = subject;
      render();
    });
    filterBar.appendChild(button);
  });

  const sortButton = document.createElement("button");
  sortButton.type = "button";
  sortButton.textContent = "Sort by grade";
  sortButton.addEventListener("click", () => {
    students = students.toSorted((a, b) => b.grade - a.grade);
    render();
  });
  filterBar.appendChild(sortButton);
}

function render() {
  renderFilters();
  list.replaceChildren();

  const visible = currentFilter === "All"
    ? students
    : students.filter((student) => student.subject === currentFilter);

  visible.forEach((student) => {
    const li = document.createElement("li");
    li.textContent = student.name + " - " + student.subject + " : " + student.grade;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      students.splice(students.indexOf(student), 1);
      render();
    });

    li.appendChild(deleteButton);
    list.appendChild(li);
  });

  updateStats();
}

function updateStats() {
  if (students.length === 0) {
    stats.textContent = "";
    return;
  }

  const total = students.reduce((sum, student) => sum + student.grade, 0);
  const average = total / students.length;
  const passing = students.filter((student) => student.grade >= 60).length;

  stats.textContent =
    "Average: " + average.toFixed(1) +
    " | Passing: " + passing + " of " + students.length;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const newStudent = {
    name: nameInput.value.trim(),
    grade: Number(gradeInput.value),
    subject: subjectInput.value.trim()
  };

  submitButton.disabled = true;
  statusMsg.textContent = "Saving…";
  try {
    const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newStudent),
      signal: AbortSignal.timeout(5000)
    });

    if (!res.ok) throw new Error("HTTP " + res.status);

    const data = await res.json();

    students.push(newStudent);
    form.reset();
    statusMsg.textContent = "Saved. Server id: " + data.id;
    render();
  } catch (err) {
    statusMsg.textContent = "Could not save the student.";
  } finally {
    submitButton.disabled = false;
  }
});

const weatherSection = document.createElement("section");
const weatherTitle = document.createElement("h2");
weatherTitle.textContent = "Weather";
const cityInput = document.createElement("input");
cityInput.type = "text";
cityInput.placeholder = "City";
const weatherButton = document.createElement("button");
weatherButton.type = "button";
weatherButton.textContent = "Get weather";
const weatherBox = document.createElement("p");

weatherSection.append(weatherTitle, cityInput, weatherButton, weatherBox);
document.body.appendChild(weatherSection);

weatherButton.addEventListener("click", async () => {
  const city = cityInput.value.trim();
  if (city === "") return;

  weatherButton.disabled = true;
  weatherBox.textContent = "Loading…";

  try {
    const geoRes = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + encodeURIComponent(city),
      { signal: AbortSignal.timeout(5000) }
    );
    if (!geoRes.ok) throw new Error("HTTP " + geoRes.status);

    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      weatherBox.textContent = "City not found.";
      return;
    }

    const place = geoData.results[0];

    const weatherRes = await fetch(
      "https://api.open-meteo.com/v1/forecast?current=temperature_2m,weather_code&latitude=" +
        place.latitude + "&longitude=" + place.longitude,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!weatherRes.ok) throw new Error("HTTP " + weatherRes.status);

    const weatherData = await weatherRes.json();

    weatherBox.textContent = place.name + ": " + weatherData.current.temperature_2m + "°C";
  } catch (err) {
    weatherBox.textContent = "Could not load the weather.";
  } finally {
    weatherButton.disabled = false;
  }
});

loadStudentsThen();