// Admin panel: create, edit and delete cats, news, appointments and users.
// mode is always "create", "edit" or "delete".

const modeTitles = {
    create: "Opret",
    edit: "Rediger",
    delete: "Slet"
};

const formCards = ["catFormCard", "newsFormCard", "appointmentFormCard", "userFormCard"];


// ---------- Shared helpers ----------

// Shows one part of the page (home, list or one of the forms) and hides the rest
function showSection(sectionId, title, intro, onBack) {
    document.getElementById("adminTitle").textContent = title;
    document.getElementById("adminIntro").textContent = intro;

    document.getElementById("adminHome").hidden = sectionId !== "adminHome";
    document.getElementById("adminList").hidden = sectionId !== "adminList";

    formCards.forEach(cardId => {
        document.getElementById(cardId).hidden = sectionId !== cardId;
    });

    const backButton = document.getElementById("adminBack");
    backButton.hidden = sectionId === "adminHome";
    backButton.onclick = onBack;

    document.body.scrollTop = 0;
}

function showHome() {
    showSection("adminHome", "Admin panel", "Vælg hvad du vil oprette, redigere eller slette.", null);
}

// Shows a searchable list of items. getText returns [title, detail] for each item
function showPickList(items, getText, onPick) {
    const listItems = document.getElementById("adminListItems");
    const search = document.getElementById("adminSearch");

    function render(filter) {
        listItems.innerHTML = "";

        const shown = items.filter(item =>
            getText(item).join(" ").toLowerCase().includes(filter)
        );

        if (shown.length === 0) {
            listItems.textContent = "Ingen fundet.";
            return;
        }

        shown.forEach(item => {
            const [title, detail] = getText(item);

            const button = document.createElement("button");
            button.type = "button";
            button.classList.add("pickItem");

            const name = document.createElement("strong");
            name.textContent = title;

            const info = document.createElement("span");
            info.textContent = detail;

            button.appendChild(name);
            button.appendChild(info);
            button.addEventListener("click", () => onPick(item));

            listItems.appendChild(button);
        });
    }

    search.value = "";
    search.oninput = () => render(search.value.trim().toLowerCase());
    render("");
}

// Locks the fields on the delete form and sets the button text
function setFormMode(fieldsId, submitId, mode, objectName) {
    document.getElementById(fieldsId).disabled = mode === "delete";

    const submit = document.getElementById(submitId);
    submit.disabled = false;
    submit.classList.toggle("danger", mode === "delete");

    if (mode === "create") {
        submit.textContent = "Opret " + objectName;
    } else if (mode === "edit") {
        submit.textContent = "Gem ændringer";
    } else {
        submit.textContent = "Slet " + objectName;
    }
}

// Sends POST / PUT / DELETE with the CSRF token (same way as appointmentBooking.js)
async function sendAdminRequest(url, method, body) {
    const csrfResponse = await fetch("/api/csrf");

    if (!csrfResponse.ok) {
        throw new Error("Kunne ikke hente sikkerhedstoken. Prøv igen.");
    }

    const csrf = await csrfResponse.json();

    const headers = {
        [csrf.headerName || "X-CSRF-TOKEN"]: csrf.token
    };

    if (body) {
        headers["Content-Type"] = "application/json";
    }

    const response = await fetch(url, {
        method: method,
        headers: headers,
        body: body ? JSON.stringify(body) : undefined
    });

    if (response.redirected) {
        window.location.href = "loginPage.html";
        return;
    }

    if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || "Handlingen kunne ikke udføres.");
    }
}

async function getJson(url, errorText) {
    const response = await fetch(url);

    if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || errorText);
    }

    return response.json();
}


// ---------- Cats ----------

let catMode = "create";
let catId = null;

async function showCatList(mode) {
    showSection("adminList", modeTitles[mode] + " kat",
        "Vælg den kat du vil " + (mode === "edit" ? "redigere." : "slette."), showHome);

    const listItems = document.getElementById("adminListItems");
    listItems.textContent = "Indlæser katte...";

    try {
        const cats = await getJson("/api/getCats", "Kunne ikke hente katte.");

        showPickList(
            cats,
            cat => [cat.name, cat.locatedInLabel + " · " + cat.birthday],
            cat => openCatForm(mode, cat.id)
        );
    } catch (error) {
        console.error("Admin cats error:", error);
        listItems.textContent = error.message;
    }
}

async function openCatForm(mode, id) {
    catMode = mode;
    catId = id;

    const form = document.getElementById("catForm");
    form.reset();

    showSection("catFormCard", modeTitles[mode] + " kat",
        mode === "delete" ? "Tjek at det er den rigtige kat, før du sletter." : "Udfyld felterne og gem.",
        mode === "create" ? showHome : () => showCatList(mode));

    setFormMode("catFields", "catSubmit", mode, "kat");

    if (mode === "create") return;

    try {
        const cat = await getJson(`/api/findCatById?id=${encodeURIComponent(id)}`, "Kunne ikke hente katten.");

        document.getElementById("catName").value = cat.name;
        document.getElementById("catBirthday").value = cat.birthday;
        document.getElementById("catGender").value = cat.gender;
        document.getElementById("catType").value = cat.catType;
        document.getElementById("catLocatedIn").value = cat.locatedIn;
        document.getElementById("catAvailability").value = cat.availability;
        document.getElementById("catDescription").value = cat.description;
    } catch (error) {
        console.error("Admin cat error:", error);
        alert(error.message);
        showCatList(mode);
    }
}

async function saveCat(event) {
    event.preventDefault();

    const cat = {
        name: document.getElementById("catName").value,
        birthday: document.getElementById("catBirthday").value,
        gender: document.getElementById("catGender").value,
        catType: document.getElementById("catType").value,
        locatedIn: document.getElementById("catLocatedIn").value,
        availability: document.getElementById("catAvailability").value,
        description: document.getElementById("catDescription").value
    };

    if (catMode === "delete" && !confirm("Er du sikker på, at du vil slette " + cat.name + "?")) {
        return;
    }

    const submit = document.getElementById("catSubmit");
    submit.disabled = true;

    try {
        if (catMode === "create") {
            await sendAdminRequest("/api/cats", "POST", cat);
            alert("Katten er oprettet");
            showHome();
        } else if (catMode === "edit") {
            await sendAdminRequest(`/api/cats/${catId}`, "PUT", cat);
            alert("Katten er opdateret");
            showCatList("edit");
        } else {
            await sendAdminRequest(`/api/cats/${catId}`, "DELETE");
            alert("Katten er slettet");
            showCatList("delete");
        }
    } catch (error) {
        console.error("Admin save cat error:", error);
        alert(error.message);
        submit.disabled = false;
    }
}


// ---------- News ----------

let newsMode = "create";
let newsId = null;

async function showNewsList(mode) {
    showSection("adminList", modeTitles[mode] + " nyhed",
        "Vælg den nyhed du vil " + (mode === "edit" ? "redigere." : "slette."), showHome);

    const listItems = document.getElementById("adminListItems");
    listItems.textContent = "Indlæser nyheder...";

    try {
        const news = await getJson("/api/news", "Kunne ikke hente nyheder.");

        showPickList(
            news,
            article => [article.title, article.date + " · " + article.publishedBy],
            article => openNewsForm(mode, article.id)
        );
    } catch (error) {
        console.error("Admin news error:", error);
        listItems.textContent = error.message;
    }
}

async function openNewsForm(mode, id) {
    newsMode = mode;
    newsId = id;

    const form = document.getElementById("newsForm");
    form.reset();

    showSection("newsFormCard", modeTitles[mode] + " nyhed",
        mode === "delete" ? "Tjek at det er den rigtige nyhed, før du sletter." : "Udfyld felterne og gem.",
        mode === "create" ? showHome : () => showNewsList(mode));

    setFormMode("newsFields", "newsSubmit", mode, "nyhed");

    if (mode === "create") return;

    try {
        const article = await getJson(`/api/news/${encodeURIComponent(id)}`, "Kunne ikke hente nyheden.");

        document.getElementById("newsTitle").value = article.title;
        document.getElementById("newsPublishedBy").value = article.publishedBy;
        document.getElementById("newsContent").value = article.content;
    } catch (error) {
        console.error("Admin news error:", error);
        alert(error.message);
        showNewsList(mode);
    }
}

async function saveNews(event) {
    event.preventDefault();

    const article = {
        title: document.getElementById("newsTitle").value,
        publishedBy: document.getElementById("newsPublishedBy").value,
        content: document.getElementById("newsContent").value
    };

    if (newsMode === "delete" && !confirm("Er du sikker på, at du vil slette nyheden?")) {
        return;
    }

    const submit = document.getElementById("newsSubmit");
    submit.disabled = true;

    try {
        if (newsMode === "create") {
            await sendAdminRequest("/api/news", "POST", article);
            alert("Nyheden er oprettet");
            showHome();
        } else if (newsMode === "edit") {
            await sendAdminRequest(`/api/news/${newsId}`, "PUT", article);
            alert("Nyheden er opdateret");
            showNewsList("edit");
        } else {
            await sendAdminRequest(`/api/news/${newsId}`, "DELETE");
            alert("Nyheden er slettet");
            showNewsList("delete");
        }
    } catch (error) {
        console.error("Admin save news error:", error);
        alert(error.message);
        submit.disabled = false;
    }
}


// ---------- Appointments ----------

let appointmentMode = "create";
let appointmentId = null;

function formatAppointmentTime(time) {
    return new Date(time).toLocaleString("da-DK", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

async function showAppointmentList(mode) {
    showSection("adminList", modeTitles[mode] + " aftale",
        "Vælg den aftale du vil " + (mode === "edit" ? "redigere." : "slette."), showHome);

    const listItems = document.getElementById("adminListItems");
    listItems.textContent = "Indlæser aftaler...";

    try {
        const appointments = await getJson("/api/admin/appointments", "Kunne ikke hente aftaler.");

        showPickList(
            appointments,
            a => [a.catName + " med " + a.userName, formatAppointmentTime(a.appointmentTime) + " · " + a.location],
            a => openAppointmentForm(mode, a.appointmentId)
        );
    } catch (error) {
        console.error("Admin appointments error:", error);
        listItems.textContent = error.message;
    }
}

// Fills the user and cat dropdowns in the appointment form
async function loadAppointmentOptions() {
    const users = await getJson("/api/admin/users", "Kunne ikke hente brugere.");
    const cats = await getJson("/api/getCats", "Kunne ikke hente katte.");

    const userSelect = document.getElementById("appointmentUser");
    userSelect.innerHTML = "";

    users.forEach(user => {
        const option = document.createElement("option");
        option.value = user.id;
        option.textContent = user.name + " (" + user.email + ")";
        userSelect.appendChild(option);
    });

    const catSelect = document.getElementById("appointmentCat");
    catSelect.innerHTML = "";

    cats.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat.id;
        option.textContent = cat.name + " (" + cat.locatedInLabel + ")";
        catSelect.appendChild(option);
    });
}

async function openAppointmentForm(mode, id) {
    appointmentMode = mode;
    appointmentId = id;

    const form = document.getElementById("appointmentForm");
    form.reset();

    showSection("appointmentFormCard", modeTitles[mode] + " aftale",
        mode === "delete" ? "Tjek at det er den rigtige aftale, før du sletter." : "Udfyld felterne og gem.",
        mode === "create" ? showHome : () => showAppointmentList(mode));

    setFormMode("appointmentFields", "appointmentSubmit", mode, "aftale");

    // User and cat can only be chosen when creating; editing only changes date and time
    document.getElementById("appointmentUser").disabled = mode !== "create";
    document.getElementById("appointmentCat").disabled = mode !== "create";

    try {
        await loadAppointmentOptions();

        if (mode === "create") return;

        const appointment = await getJson(`/api/admin/appointments/${encodeURIComponent(id)}`, "Kunne ikke hente aftalen.");

        // appointmentTime looks like "2026-11-17T11:00:00"
        const date = appointment.appointmentTime.substring(0, 10);
        const startTime = appointment.appointmentTime.substring(11, 16);

        document.getElementById("appointmentUser").value = appointment.userId;
        document.getElementById("appointmentCat").value = appointment.catId;
        document.getElementById("appointmentDate").value = date;

        const slotOption = document.querySelector(`#appointmentSlot option[data-start="${startTime}"]`);
        if (slotOption) {
            document.getElementById("appointmentSlot").value = slotOption.value;
        }
    } catch (error) {
        console.error("Admin appointment error:", error);
        alert(error.message);
        mode === "create" ? showHome() : showAppointmentList(mode);
    }
}

async function saveAppointment(event) {
    event.preventDefault();

    const appointment = {
        userId: Number(document.getElementById("appointmentUser").value),
        catId: Number(document.getElementById("appointmentCat").value),
        date: document.getElementById("appointmentDate").value,
        slot: document.getElementById("appointmentSlot").value
    };

    if (appointmentMode === "delete" && !confirm("Er du sikker på, at du vil slette aftalen?")) {
        return;
    }

    const submit = document.getElementById("appointmentSubmit");
    submit.disabled = true;

    try {
        if (appointmentMode === "create") {
            await sendAdminRequest("/api/admin/appointments", "POST", appointment);
            alert("Aftalen er oprettet");
            showHome();
        } else if (appointmentMode === "edit") {
            await sendAdminRequest(`/api/admin/appointments/${appointmentId}`, "PUT", {
                date: appointment.date,
                slot: appointment.slot
            });
            alert("Aftalen er opdateret");
            showAppointmentList("edit");
        } else {
            await sendAdminRequest(`/api/admin/appointments/${appointmentId}`, "DELETE");
            alert("Aftalen er slettet");
            showAppointmentList("delete");
        }
    } catch (error) {
        console.error("Admin save appointment error:", error);
        alert(error.message);
        submit.disabled = false;
    }
}


// ---------- Users ----------

let userMode = "create";
let userId = null;

async function showUserList(mode) {
    showSection("adminList", modeTitles[mode] + " bruger",
        "Vælg den bruger du vil " + (mode === "edit" ? "redigere." : "slette."), showHome);

    const listItems = document.getElementById("adminListItems");
    listItems.textContent = "Indlæser brugere...";

    try {
        const users = await getJson("/api/admin/users", "Kunne ikke hente brugere.");

        showPickList(
            users,
            user => [user.name, user.email],
            user => openUserForm(mode, user.id)
        );
    } catch (error) {
        console.error("Admin users error:", error);
        listItems.textContent = error.message;
    }
}

async function openUserForm(mode, id) {
    userMode = mode;
    userId = id;

    const form = document.getElementById("userForm");
    form.reset();

    showSection("userFormCard", modeTitles[mode] + " bruger",
        mode === "delete" ? "Tjek at det er den rigtige bruger, før du sletter." : "Udfyld felterne og gem.",
        mode === "create" ? showHome : () => showUserList(mode));

    setFormMode("userFields", "userSubmit", mode, "bruger");

    // Admin can only set a password when creating a user
    document.getElementById("userPasswordField").hidden = mode !== "create";
    document.getElementById("userPassword").required = mode === "create";

    if (mode === "create") return;

    try {
        const user = await getJson(`/api/admin/users/${encodeURIComponent(id)}`, "Kunne ikke hente brugeren.");

        document.getElementById("userName").value = user.name;
        document.getElementById("userEmail").value = user.email;
        document.getElementById("userPhone").value = user.phone;
        document.getElementById("userBirthday").value = user.birthday;
        document.getElementById("userAddress").value = user.address;
    } catch (error) {
        console.error("Admin user error:", error);
        alert(error.message);
        showUserList(mode);
    }
}

async function saveUser(event) {
    event.preventDefault();

    const user = {
        name: document.getElementById("userName").value,
        email: document.getElementById("userEmail").value,
        phoneNumber: document.getElementById("userPhone").value,
        birthday: document.getElementById("userBirthday").value,
        address: document.getElementById("userAddress").value
    };

    if (userMode === "create") {
        user.password = document.getElementById("userPassword").value;
    }

    if (userMode === "delete" && !confirm("Er du sikker på, at du vil slette " + user.name + "?")) {
        return;
    }

    const submit = document.getElementById("userSubmit");
    submit.disabled = true;

    try {
        if (userMode === "create") {
            await sendAdminRequest("/api/admin/users", "POST", user);
            alert("Brugeren er oprettet");
            showHome();
        } else if (userMode === "edit") {
            await sendAdminRequest(`/api/admin/users/${userId}`, "PUT", user);
            alert("Brugeren er opdateret");
            showUserList("edit");
        } else {
            await sendAdminRequest(`/api/admin/users/${userId}`, "DELETE");
            alert("Brugeren er slettet");
            showUserList("delete");
        }
    } catch (error) {
        console.error("Admin save user error:", error);
        alert(error.message);
        submit.disabled = false;
    }
}


document.getElementById("catForm").addEventListener("submit", saveCat);
document.getElementById("newsForm").addEventListener("submit", saveNews);
document.getElementById("appointmentForm").addEventListener("submit", saveAppointment);
document.getElementById("userForm").addEventListener("submit", saveUser);

showHome();
