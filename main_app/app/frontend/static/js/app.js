
const pages = {
    dashboard: {
        title: "Главная панель",
        description: "Обзор информационной системы автосервиса."
    },
    clients: {
        title: "Клиенты",
        description: "Управление данными клиентов автосервиса."
    },
    vehicles: {
        title: "Автомобили",
        description: "Учёт автомобилей и их владельцев."
    },
    services: {
        title: "Услуги",
        description: "Управление перечнем услуг и их стоимостью."
    },
    "work-orders": {
        title: "Заказ-наряды",
        description: "Создание и управление заказ-нарядами."
    },
    repair: {
        title: "Прозрачный ремонт",
        description: "Контроль ремонтных задач, статусов и истории выполнения работ."
    }
};

const navLinks = document.querySelectorAll(".nav-link");
const moduleCards = document.querySelectorAll(".module-card");

const dashboardPage = document.getElementById("dashboard-page");
const contentPage = document.getElementById("content-page");
const pageTitle = document.getElementById("page-title");

const clientsPage = document.getElementById("clients-page");
const placeholderPage = document.getElementById("placeholder-page");

const clientsTableBody = document.getElementById("clients-table-body");
const clientsMessage = document.getElementById("clients-message");

const clientForm = document.getElementById("client-form");
const clientFormContainer = document.getElementById("client-form-container");
const clientFormTitle = document.getElementById("client-form-title");
const clientFormError = document.getElementById("client-form-error");

const clientSearch = document.getElementById("client-search");

let clients = [];
let editingClientId = null;

// Переключение страниц
function openPage(pageName) {
    const page = pages[pageName];

    if (!page) return;

    pageTitle.textContent = page.title;

    navLinks.forEach(link => {
        link.classList.toggle(
            "active",
            link.dataset.page === pageName
        );
    });

    if (pageName === "dashboard") {
        dashboardPage.classList.remove("hidden");
        contentPage.classList.add("hidden");
        return;
    }

    dashboardPage.classList.add("hidden");
    contentPage.classList.remove("hidden");

    if (pageName === "clients") {
        clientsPage.classList.remove("hidden");
        vehiclesPage.classList.add("hidden");
        servicesPage.classList.add("hidden");
        workOrdersPage.classList.add("hidden");
        repairPage.classList.add("hidden");
        placeholderPage.classList.add("hidden");
        loadClients();
    } else if (pageName === "vehicles") {
        clientsPage.classList.add("hidden");
        vehiclesPage.classList.remove("hidden");
        servicesPage.classList.add("hidden");
        workOrdersPage.classList.add("hidden");
        repairPage.classList.add("hidden");
        placeholderPage.classList.add("hidden");
        loadVehicles();
    } else if (pageName === "services") {
        clientsPage.classList.add("hidden");
        vehiclesPage.classList.add("hidden");
        servicesPage.classList.remove("hidden");
        workOrdersPage.classList.add("hidden");
        repairPage.classList.add("hidden");
        placeholderPage.classList.add("hidden");
        loadServices();
    } else if (pageName === "work-orders") {
        clientsPage.classList.add("hidden");
        vehiclesPage.classList.add("hidden");
        servicesPage.classList.add("hidden");
        workOrdersPage.classList.remove("hidden");
        repairPage.classList.add("hidden");
        placeholderPage.classList.add("hidden");
        loadWorkOrders();
    } else if (pageName === "repair") {
        clientsPage.classList.add("hidden");
        vehiclesPage.classList.add("hidden");
        servicesPage.classList.add("hidden");
        workOrdersPage.classList.add("hidden");
        repairPage.classList.remove("hidden");
        placeholderPage.classList.add("hidden");
        loadRepairTasks();
    } else {
        clientsPage.classList.add("hidden");
        vehiclesPage.classList.add("hidden");
        servicesPage.classList.add("hidden");
        workOrdersPage.classList.add("hidden");
        repairPage.classList.add("hidden");
        placeholderPage.classList.remove("hidden");

        document.getElementById("placeholder-title").textContent =
            page.title;

        document.getElementById("placeholder-description").textContent =
            page.description;
    }
}

// Показываем сообщение
function showMessage(element, message, type = "success") {
    element.textContent = message;
    element.className = `message ${type}`;
}

// Загружаем список клиентов
async function loadClients() {
    clientsTableBody.innerHTML = `
        <tr>
            <td colspan="5">Загрузка данных...</td>
        </tr>
    `;

    try {
        const response = await fetch("/clients/");

        if (!response.ok) {
            throw new Error("Не удалось получить список клиентов");
        }

        clients = await response.json();

        renderClients();

    } catch (error) {
        clientsTableBody.innerHTML = `
            <tr>
                <td colspan="5">Ошибка загрузки данных</td>
            </tr>
        `;

        showMessage(
            clientsMessage,
            "Ошибка соединения с сервером. Проверьте работу приложения.",
            "error"
        );

        console.error(error);
    }
}

// Отображаем таблицу клиентов
function renderClients() {
    const searchText = clientSearch.value.toLowerCase().trim();

    const filteredClients = clients.filter(client => {
        return (
            client.full_name.toLowerCase().includes(searchText) ||
            client.phone.toLowerCase().includes(searchText)
        );
    });

    if (filteredClients.length === 0) {
        clientsTableBody.innerHTML = `
            <tr>
                <td colspan="5">Клиенты не найдены</td>
            </tr>
        `;
        return;
    }

    clientsTableBody.innerHTML = filteredClients.map(client => `
        <tr>
            <td>${client.id}</td>
            <td>${escapeHTML(client.full_name)}</td>
            <td>${escapeHTML(client.phone)}</td>
            <td>${escapeHTML(client.email || "Не указана")}</td>
            <td>
                <button
                    class="table-button edit-button"
                    data-action="edit"
                    data-id="${client.id}">
                    Изменить
                </button>

                <button
                    class="table-button delete-button"
                    data-action="delete"
                    data-id="${client.id}">
                    Удалить
                </button>
            </td>
        </tr>
    `).join("");
}

// Защита отображаемого текста от HTML-разметки
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Открываем форму добавления
function openCreateForm() {
    editingClientId = null;

    clientForm.reset();

    clientFormTitle.textContent = "Добавление клиента";
    clientFormError.classList.add("hidden");

    clientFormContainer.classList.remove("hidden");
}

// Открываем форму редактирования
function openEditForm(client) {
    editingClientId = client.id;

    document.getElementById("client-full-name").value =
        client.full_name;

    document.getElementById("client-phone").value =
        client.phone;

    document.getElementById("client-email").value =
        client.email || "";

    clientFormTitle.textContent = "Редактирование клиента";
    clientFormError.classList.add("hidden");

    clientFormContainer.classList.remove("hidden");
}

// Закрываем форму
function closeClientForm() {
    clientFormContainer.classList.add("hidden");
    clientForm.reset();
    editingClientId = null;
}

// Отправляем данные формы
clientForm.addEventListener("submit", async event => {
    event.preventDefault();

    const clientData = {
        full_name: document.getElementById("client-full-name").value.trim(),
        phone: document.getElementById("client-phone").value.trim(),
        email: document.getElementById("client-email").value.trim() || null
    };

    if (!clientData.full_name || !clientData.phone) {
        showMessage(
            clientFormError,
            "Заполните ФИО и номер телефона.",
            "error"
        );
        return;
    }

    const isEditing = editingClientId !== null;

    const url = isEditing
        ? `/clients/${editingClientId}`
        : "/clients/";

    try {
        const response = await fetch(url, {
            method: isEditing ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(clientData)
        });

        if (!response.ok) {
            let errorMessage = "Не удалось сохранить данные клиента.";

            try {
                const errorData = await response.json();

                if (typeof errorData.detail === "string") {
                    errorMessage = errorData.detail;
                } else if (Array.isArray(errorData.detail)) {
                    errorMessage = errorData.detail
                        .map(item => item.msg)
                        .join("; ");
                }
            } catch {
                // Используем стандартное сообщение
            }

            throw new Error(errorMessage);
        }

        closeClientForm();

        showMessage(
            clientsMessage,
            isEditing
                ? "Данные клиента успешно изменены."
                : "Новый клиент успешно добавлен.",
            "success"
        );

        await loadClients();

    } catch (error) {
        showMessage(clientFormError, error.message, "error");
        console.error(error);
    }
});

// Обработка кнопок таблицы
clientsTableBody.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const clientId = Number(button.dataset.id);
    const action = button.dataset.action;

    const client = clients.find(item => item.id === clientId);

    if (!client) return;

    if (action === "edit") {
        openEditForm(client);
    }

    if (action === "delete") {
        const confirmed = confirm(
            `Вы действительно хотите удалить клиента "${client.full_name}"?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(`/clients/${clientId}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error(
                    "Не удалось удалить клиента. Возможно, с ним связаны автомобили."
                );
            }

            showMessage(
                clientsMessage,
                "Клиент успешно удалён.",
                "success"
            );

            await loadClients();

        } catch (error) {
            showMessage(clientsMessage, error.message, "error");
            console.error(error);
        }
    }
});

// Кнопки управления
document.getElementById("add-client").addEventListener(
    "click",
    openCreateForm
);

document.getElementById("refresh-clients").addEventListener(
    "click",
    loadClients
);

document.getElementById("cancel-client-form").addEventListener(
    "click",
    closeClientForm
);

clientSearch.addEventListener("input", renderClients);


// ===== Раздел автомобилей =====

const vehiclesPage = document.getElementById("vehicles-page");
const vehiclesTableBody = document.getElementById("vehicles-table-body");
const vehiclesMessage = document.getElementById("vehicles-message");
const vehicleForm = document.getElementById("vehicle-form");
const vehicleFormContainer = document.getElementById("vehicle-form-container");
const vehicleFormTitle = document.getElementById("vehicle-form-title");
const vehicleFormError = document.getElementById("vehicle-form-error");
const vehicleSearch = document.getElementById("vehicle-search");
const vehicleClientSelect = document.getElementById("vehicle-client");

let vehicles = [];
let vehicleOwners = [];
let editingVehicleId = null;

// Загружаем автомобили и список клиентов
async function loadVehicles() {
    vehiclesMessage.classList.add("hidden");
    vehiclesTableBody.innerHTML =
        '<tr><td colspan="7">Загрузка данных...</td></tr>';

    try {
        const [vehiclesResponse, clientsResponse] = await Promise.all([
            fetch("/vehicles/"),
            fetch("/clients/")
        ]);

        if (!vehiclesResponse.ok || !clientsResponse.ok) {
            throw new Error("Не удалось загрузить данные автомобилей или клиентов.");
        }

        vehicles = await vehiclesResponse.json();
        vehicleOwners = await clientsResponse.json();

        populateVehicleClients();
        renderVehicles();

    } catch (error) {
        vehiclesTableBody.innerHTML =
            '<tr><td colspan="7">Ошибка загрузки данных.</td></tr>';
        showMessage(vehiclesMessage, error.message, "error");
        console.error(error);
    }
}

// Заполняем список владельцев
function populateVehicleClients(selectedId = "") {
    vehicleClientSelect.innerHTML =
        '<option value="">Выберите клиента</option>';

    vehicleOwners.forEach(client => {
        const option = document.createElement("option");
        option.value = client.id;
        option.textContent = `${client.full_name} (ID: ${client.id})`;

        if (String(client.id) === String(selectedId)) {
            option.selected = true;
        }

        vehicleClientSelect.appendChild(option);
    });

    if (vehicleOwners.length === 0) {
        vehicleClientSelect.innerHTML =
            '<option value="">Сначала добавьте клиента</option>';
    }
}

// Отображаем список автомобилей
function renderVehicles() {
    const search = vehicleSearch.value.toLowerCase().trim();

    const filteredVehicles = vehicles.filter(vehicle => {
        const text = [
            vehicle.make,
            vehicle.model,
            vehicle.vin || ""
        ].join(" ").toLowerCase();

        return text.includes(search);
    });

    if (filteredVehicles.length === 0) {
        vehiclesTableBody.innerHTML =
            '<tr><td colspan="7">Автомобили не найдены.</td></tr>';
        return;
    }

    vehiclesTableBody.innerHTML = filteredVehicles.map(vehicle => {
        const owner = vehicleOwners.find(
            client => client.id === vehicle.client_id
        );

        const ownerName = owner
            ? owner.full_name
            : `Клиент #${vehicle.client_id}`;

        return `
            <tr>
                <td>${vehicle.id}</td>
                <td>${escapeHTML(ownerName)}</td>
                <td>${escapeHTML(vehicle.make)}</td>
                <td>${escapeHTML(vehicle.model)}</td>
                <td>${vehicle.year ?? "—"}</td>
                <td>${escapeHTML(vehicle.vin || "—")}</td>
                <td>
                    <button class="table-button edit-button"
                        data-action="edit" data-id="${vehicle.id}">
                        Изменить
                    </button>
                    <button class="table-button delete-button"
                        data-action="delete" data-id="${vehicle.id}">
                        Удалить
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// Открываем форму добавления
function openCreateVehicleForm() {
    editingVehicleId = null;
    vehicleForm.reset();

    vehicleFormTitle.textContent = "Добавление автомобиля";
    vehicleFormError.classList.add("hidden");
    vehicleClientSelect.disabled = false;

    populateVehicleClients();

    if (vehicleOwners.length === 0) {
        showMessage(
            vehicleFormError,
            "Сначала добавьте хотя бы одного клиента в разделе «Клиенты».",
            "error"
        );
    }

    vehicleFormContainer.classList.remove("hidden");
    vehicleFormContainer.scrollIntoView({ behavior: "smooth" });
}

// Открываем форму редактирования
function openEditVehicleForm(vehicle) {
    editingVehicleId = vehicle.id;
    vehicleForm.reset();

    vehicleFormTitle.textContent = "Редактирование автомобиля";
    vehicleFormError.classList.add("hidden");

    populateVehicleClients(vehicle.client_id);
    vehicleClientSelect.disabled = true;

    document.getElementById("vehicle-make").value = vehicle.make;
    document.getElementById("vehicle-model").value = vehicle.model;
    document.getElementById("vehicle-year").value = vehicle.year ?? "";
    document.getElementById("vehicle-vin").value = vehicle.vin ?? "";

    vehicleFormContainer.classList.remove("hidden");
    vehicleFormContainer.scrollIntoView({ behavior: "smooth" });
}

// Закрываем форму
function closeVehicleForm() {
    vehicleForm.reset();
    editingVehicleId = null;
    vehicleClientSelect.disabled = false;
    vehicleFormContainer.classList.add("hidden");
    vehicleFormError.classList.add("hidden");
}

// Получаем понятное сообщение об ошибке API
function getVehicleError(data) {
    if (Array.isArray(data.detail)) {
        return data.detail.map(item => item.msg).join("; ");
    }

    return data.detail || "Произошла ошибка при сохранении автомобиля.";
}

// Сохраняем автомобиль
vehicleForm.addEventListener("submit", async event => {
    event.preventDefault();

    const wasEditing = editingVehicleId !== null;

    const make = document.getElementById("vehicle-make").value.trim();
    const model = document.getElementById("vehicle-model").value.trim();
    const yearValue = document.getElementById("vehicle-year").value;
    const vinValue = document.getElementById("vehicle-vin").value.trim();

    const vehicleData = {
        make,
        model,
        year: yearValue ? Number(yearValue) : null,
        vin: vinValue || null
    };

    let url = "/vehicles/";
    let method = "POST";

    if (editingVehicleId !== null) {
        url = `/vehicles/${editingVehicleId}`;
        method = "PUT";
    } else {
        vehicleData.client_id = Number(vehicleClientSelect.value);
    }

    try {
        const response = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(vehicleData)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(getVehicleError(data));
        }

        closeVehicleForm();

        showMessage(
            vehiclesMessage,
            wasEditing
                ? "Данные автомобиля успешно обновлены."
                : "Автомобиль успешно добавлен.",
            "success"
        );

        await loadVehicles();

    } catch (error) {
        showMessage(vehicleFormError, error.message, "error");
        console.error(error);
    }
});

// Обработка кнопок изменения и удаления
vehiclesTableBody.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const vehicleId = Number(button.dataset.id);
    const vehicle = vehicles.find(item => item.id === vehicleId);

    if (!vehicle) return;

    if (button.dataset.action === "edit") {
        openEditVehicleForm(vehicle);
        return;
    }

    if (button.dataset.action === "delete") {
        const confirmed = confirm(
            `Вы действительно хотите удалить автомобиль ${vehicle.make} ${vehicle.model}?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(`/vehicles/${vehicleId}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                let data = {};
                try {
                    data = await response.json();
                } catch (_) {}

                throw new Error(
                    data.detail ||
                    "Не удалось удалить автомобиль. Возможно, с ним связаны заказ-наряды."
                );
            }

            showMessage(
                vehiclesMessage,
                "Автомобиль успешно удалён.",
                "success"
            );

            await loadVehicles();

        } catch (error) {
            showMessage(vehiclesMessage, error.message, "error");
            console.error(error);
        }
    }
});

// Кнопки управления автомобилями
document.getElementById("add-vehicle").addEventListener(
    "click",
    openCreateVehicleForm
);

document.getElementById("refresh-vehicles").addEventListener(
    "click",
    loadVehicles
);

document.getElementById("cancel-vehicle-form").addEventListener(
    "click",
    closeVehicleForm
);

vehicleSearch.addEventListener("input", renderVehicles);


// ===== Раздел услуг =====

const servicesPage = document.getElementById("services-page");
const servicesTableBody = document.getElementById("services-table-body");
const servicesMessage = document.getElementById("services-message");
const serviceForm = document.getElementById("service-form");
const serviceFormContainer = document.getElementById("service-form-container");
const serviceFormTitle = document.getElementById("service-form-title");
const serviceFormError = document.getElementById("service-form-error");
const serviceSearch = document.getElementById("service-search");

let services = [];
let editingServiceId = null;

// Загружаем услуги с сервера
async function loadServices() {
    servicesMessage.classList.add("hidden");
    servicesTableBody.innerHTML =
        '<tr><td colspan="5">Загрузка данных...</td></tr>';

    try {
        const response = await fetch("/services/");

        if (!response.ok) {
            throw new Error("Не удалось загрузить список услуг.");
        }

        services = await response.json();
        renderServices();

    } catch (error) {
        servicesTableBody.innerHTML =
            '<tr><td colspan="5">Ошибка загрузки данных.</td></tr>';
        showMessage(servicesMessage, error.message, "error");
        console.error(error);
    }
}

// Отображаем список услуг
function renderServices() {
    const search = serviceSearch.value.toLowerCase().trim();

    const filteredServices = services.filter(service => {
        const text = [
            service.name,
            service.description || ""
        ].join(" ").toLowerCase();

        return text.includes(search);
    });

    if (filteredServices.length === 0) {
        servicesTableBody.innerHTML =
            '<tr><td colspan="5">Услуги не найдены.</td></tr>';
        return;
    }

    servicesTableBody.innerHTML = filteredServices.map(service => `
        <tr>
            <td>${service.id}</td>
            <td>${escapeHTML(service.name)}</td>
            <td>${escapeHTML(service.description || "—")}</td>
            <td>${Number(service.price).toFixed(2)}</td>
            <td>
                <button class="table-button edit-button"
                    data-action="edit" data-id="${service.id}">
                    Изменить
                </button>
                <button class="table-button delete-button"
                    data-action="delete" data-id="${service.id}">
                    Удалить
                </button>
            </td>
        </tr>
    `).join("");
}

// Открываем форму добавления
function openCreateServiceForm() {
    editingServiceId = null;
    serviceForm.reset();

    serviceFormTitle.textContent = "Добавление услуги";
    serviceFormError.classList.add("hidden");

    serviceFormContainer.classList.remove("hidden");
    serviceFormContainer.scrollIntoView({ behavior: "smooth" });
}

// Открываем форму редактирования
function openEditServiceForm(service) {
    editingServiceId = service.id;
    serviceForm.reset();

    serviceFormTitle.textContent = "Редактирование услуги";
    serviceFormError.classList.add("hidden");

    document.getElementById("service-name").value = service.name;
    document.getElementById("service-description").value =
        service.description || "";
    document.getElementById("service-price").value = service.price;

    serviceFormContainer.classList.remove("hidden");
    serviceFormContainer.scrollIntoView({ behavior: "smooth" });
}

// Закрываем форму
function closeServiceForm() {
    serviceForm.reset();
    editingServiceId = null;
    serviceFormContainer.classList.add("hidden");
    serviceFormError.classList.add("hidden");
}

// Формируем сообщение об ошибке API
function getServiceError(data) {
    if (Array.isArray(data.detail)) {
        return data.detail.map(item => item.msg).join("; ");
    }

    return data.detail || "Произошла ошибка при сохранении услуги.";
}

// Сохраняем услугу
serviceForm.addEventListener("submit", async event => {
    event.preventDefault();

    const wasEditing = editingServiceId !== null;

    const serviceData = {
        name: document.getElementById("service-name").value.trim(),
        description:
            document.getElementById("service-description").value.trim() || null,
        price: Number(document.getElementById("service-price").value)
    };

    const url = wasEditing
        ? `/services/${editingServiceId}`
        : "/services/";

    const method = wasEditing ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(serviceData)
        });

        const data = response.status === 204 ? {} : await response.json();

        if (!response.ok) {
            throw new Error(getServiceError(data));
        }

        closeServiceForm();

        showMessage(
            servicesMessage,
            wasEditing
                ? "Услуга успешно обновлена."
                : "Услуга успешно добавлена.",
            "success"
        );

        await loadServices();

    } catch (error) {
        showMessage(serviceFormError, error.message, "error");
        console.error(error);
    }
});

// Обработка кнопок изменения и удаления
servicesTableBody.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const serviceId = Number(button.dataset.id);
    const service = services.find(item => item.id === serviceId);

    if (!service) return;

    if (button.dataset.action === "edit") {
        openEditServiceForm(service);
        return;
    }

    if (button.dataset.action === "delete") {
        const confirmed = confirm(
            `Вы действительно хотите удалить услугу "${service.name}"?`
        );

        if (!confirmed) return;

        try {
            const response = await fetch(`/services/${serviceId}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                let data = {};
                try {
                    data = await response.json();
                } catch (_) {}

                throw new Error(
                    data.detail || "Не удалось удалить услугу."
                );
            }

            showMessage(
                servicesMessage,
                "Услуга успешно удалена.",
                "success"
            );

            await loadServices();

        } catch (error) {
            showMessage(servicesMessage, error.message, "error");
            console.error(error);
        }
    }
});

// Кнопки управления услугами
document.getElementById("add-service").addEventListener(
    "click",
    openCreateServiceForm
);

document.getElementById("refresh-services").addEventListener(
    "click",
    loadServices
);

document.getElementById("cancel-service-form").addEventListener(
    "click",
    closeServiceForm
);

serviceSearch.addEventListener("input", renderServices);


// ===== Раздел заказ-нарядов =====

const workOrdersPage = document.getElementById("work-orders-page");
const workOrdersTableBody = document.getElementById("work-orders-table-body");
const workOrdersMessage = document.getElementById("work-orders-message");
const workOrderForm = document.getElementById("work-order-form");
const workOrderFormContainer = document.getElementById("work-order-form-container");
const workOrderFormTitle = document.getElementById("work-order-form-title");
const workOrderFormError = document.getElementById("work-order-form-error");
const workOrderVehicleSelect = document.getElementById("work-order-vehicle");
const workOrderDescription = document.getElementById("work-order-description");
const workOrderServicesSelect = document.getElementById("work-order-services");
const workOrderStatusSelect = document.getElementById("work-order-status");
const workOrderTotalPreview = document.getElementById("work-order-total-preview");
const workOrderSearch = document.getElementById("work-order-search");

let workOrders = [];
let workOrderVehicles = [];
let workOrderServices = [];
let editingWorkOrderId = null;

// Загружаем заказ-наряды, автомобили и услуги
async function loadWorkOrders() {
    workOrdersMessage.classList.add("hidden");
    workOrdersTableBody.innerHTML =
        '<tr><td colspan="7">Загрузка данных...</td></tr>';

    try {
        const [ordersResponse, vehiclesResponse, servicesResponse] =
            await Promise.all([
                fetch("/work-orders/"),
                fetch("/vehicles/"),
                fetch("/services/")
            ]);

        if (!ordersResponse.ok || !vehiclesResponse.ok || !servicesResponse.ok) {
            throw new Error("Не удалось загрузить заказ-наряды или справочники.");
        }

        workOrders = await ordersResponse.json();
        workOrderVehicles = await vehiclesResponse.json();
        workOrderServices = await servicesResponse.json();

        renderWorkOrders();

    } catch (error) {
        workOrdersTableBody.innerHTML =
            '<tr><td colspan="7">Ошибка загрузки данных.</td></tr>';
        showMessage(workOrdersMessage, error.message, "error");
        console.error(error);
    }
}

// Находим автомобиль по идентификатору
function getWorkOrderVehicle(vehicleId) {
    return workOrderVehicles.find(vehicle => vehicle.id === vehicleId);
}

// Отображаем список заказ-нарядов
function renderWorkOrders() {
    const search = workOrderSearch.value.toLowerCase().trim();

    const filteredOrders = workOrders.filter(order => {
        const vehicle = getWorkOrderVehicle(order.vehicle_id);
        const vehicleName = vehicle
            ? `${vehicle.make} ${vehicle.model}`
            : "";

        return [
            String(order.id),
            order.description,
            vehicleName,
            order.status
        ].join(" ").toLowerCase().includes(search);
    });

    if (filteredOrders.length === 0) {
        workOrdersTableBody.innerHTML =
            '<tr><td colspan="7">Заказ-наряды не найдены.</td></tr>';
        return;
    }

    const statuses = {
        new: "Новый",
        in_progress: "В работе",
        completed: "Завершён",
        cancelled: "Отменён"
    };

    workOrdersTableBody.innerHTML = filteredOrders.map(order => {
        const vehicle = getWorkOrderVehicle(order.vehicle_id);
        const vehicleName = vehicle
            ? `${vehicle.make} ${vehicle.model}`
            : `Автомобиль №${order.vehicle_id}`;

        const date = order.created_at
            ? new Date(order.created_at).toLocaleString("ru-RU")
            : "—";

        return `
            <tr>
                <td>${order.id}</td>
                <td>${escapeHTML(vehicleName)}</td>
                <td>${escapeHTML(order.description)}</td>
                <td>${escapeHTML(statuses[order.status] || order.status)}</td>
                <td>${Number(order.total_cost).toFixed(2)}</td>
                <td>${escapeHTML(date)}</td>
                <td>
                    <button class="table-button edit-button"
                        data-action="edit" data-id="${order.id}">
                        Изменить
                    </button>
                    <button class="table-button delete-button"
                        data-action="delete" data-id="${order.id}">
                        Удалить
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

// Заполняем список автомобилей
function populateWorkOrderVehicles(selectedId = "") {
    workOrderVehicleSelect.innerHTML =
        '<option value="">Выберите автомобиль</option>';

    workOrderVehicles.forEach(vehicle => {
        const option = document.createElement("option");
        option.value = vehicle.id;
        option.textContent =
            `${vehicle.make} ${vehicle.model} (${vehicle.year || "год не указан"})`;
        if (String(vehicle.id) === String(selectedId)) {
            option.selected = true;
        }
        workOrderVehicleSelect.appendChild(option);
    });
}

// Заполняем список услуг
function populateWorkOrderServices(selectedIds = []) {
    workOrderServicesSelect.innerHTML = "";

    workOrderServices.forEach(service => {
        const option = document.createElement("option");
        option.value = service.id;
        option.textContent =
            `${service.name} — ${Number(service.price).toFixed(2)} руб.`;
        option.selected = selectedIds.includes(service.id);
        workOrderServicesSelect.appendChild(option);
    });

    updateWorkOrderTotal();
}

// Рассчитываем предварительную стоимость
function updateWorkOrderTotal() {
    const selectedIds = Array.from(workOrderServicesSelect.selectedOptions)
        .map(option => Number(option.value));

    const total = workOrderServices
        .filter(service => selectedIds.includes(service.id))
        .reduce((sum, service) => sum + Number(service.price), 0);

    workOrderTotalPreview.textContent =
        `Предварительная стоимость: ${total.toFixed(2)} руб.`;
}

// Открываем форму создания
function openCreateWorkOrderForm() {
    editingWorkOrderId = null;
    workOrderForm.reset();

    workOrderFormTitle.textContent = "Создание заказ-наряда";
    workOrderFormError.classList.add("hidden");
    workOrderVehicleSelect.disabled = false;
    workOrderStatusSelect.value = "new";

    populateWorkOrderVehicles();
    populateWorkOrderServices();

    workOrderFormContainer.classList.remove("hidden");
    workOrderFormContainer.scrollIntoView({ behavior: "smooth" });
}

// Открываем форму редактирования
function openEditWorkOrderForm(order) {
    editingWorkOrderId = order.id;
    workOrderForm.reset();

    workOrderFormTitle.textContent =
        `Редактирование заказ-наряда №${order.id}`;
    workOrderFormError.classList.add("hidden");

    populateWorkOrderVehicles(order.vehicle_id);
    workOrderVehicleSelect.disabled = true;

    workOrderDescription.value = order.description;
    workOrderStatusSelect.value = order.status;

    populateWorkOrderServices(order.service_ids || []);

    workOrderFormContainer.classList.remove("hidden");
    workOrderFormContainer.scrollIntoView({ behavior: "smooth" });
}

// Закрываем форму
function closeWorkOrderForm() {
    workOrderForm.reset();
    editingWorkOrderId = null;
    workOrderVehicleSelect.disabled = false;
    workOrderFormContainer.classList.add("hidden");
    workOrderFormError.classList.add("hidden");
}

// Получаем сообщение об ошибке API
function getWorkOrderError(data) {
    if (Array.isArray(data.detail)) {
        return data.detail.map(item => item.msg).join("; ");
    }
    return data.detail || "Произошла ошибка при сохранении заказ-наряда.";
}

// Сохраняем заказ-наряд
workOrderForm.addEventListener("submit", async event => {
    event.preventDefault();

    const wasEditing = editingWorkOrderId !== null;

    const selectedServiceIds =
        Array.from(workOrderServicesSelect.selectedOptions)
            .map(option => Number(option.value));

    const orderData = {
        description: workOrderDescription.value.trim(),
        service_ids: selectedServiceIds
    };

    if (wasEditing) {
        orderData.status = workOrderStatusSelect.value;
    } else {
        orderData.vehicle_id = Number(workOrderVehicleSelect.value);
    }

    const url = wasEditing
        ? `/work-orders/${editingWorkOrderId}`
        : "/work-orders/";

    try {
        const response = await fetch(url, {
            method: wasEditing ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(orderData)
        });

        const data = response.status === 204 ? {} : await response.json();

        if (!response.ok) {
            throw new Error(getWorkOrderError(data));
        }

        closeWorkOrderForm();
        await loadWorkOrders();

        showMessage(
            workOrdersMessage,
            wasEditing
                ? "Заказ-наряд успешно обновлён."
                : "Заказ-наряд успешно создан.",
            "success"
        );

    } catch (error) {
        showMessage(workOrderFormError, error.message, "error");
        console.error(error);
    }
});

// Обработка кнопок изменения и удаления
workOrdersTableBody.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const orderId = Number(button.dataset.id);
    const order = workOrders.find(item => item.id === orderId);

    if (!order) return;

    if (button.dataset.action === "edit") {
        openEditWorkOrderForm(order);
        return;
    }

    if (button.dataset.action === "delete") {
        if (!confirm(`Удалить заказ-наряд №${orderId}?`)) return;

        try {
            const response = await fetch(`/work-orders/${orderId}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                let data = {};
                try {
                    data = await response.json();
                } catch (_) {}
                throw new Error(getWorkOrderError(data));
            }

            await loadWorkOrders();
            showMessage(
                workOrdersMessage,
                "Заказ-наряд успешно удалён.",
                "success"
            );

        } catch (error) {
            showMessage(workOrdersMessage, error.message, "error");
            console.error(error);
        }
    }
});

// Кнопки и поля раздела заказ-нарядов
document.getElementById("add-work-order").addEventListener(
    "click",
    openCreateWorkOrderForm
);

document.getElementById("refresh-work-orders").addEventListener(
    "click",
    loadWorkOrders
);

document.getElementById("cancel-work-order-form").addEventListener(
    "click",
    closeWorkOrderForm
);

workOrderSearch.addEventListener("input", renderWorkOrders);
workOrderServicesSelect.addEventListener("change", updateWorkOrderTotal);


// Логика раздела «Прозрачный ремонт»
const repairPage = document.getElementById("repair-page");
const repairTableBody = document.getElementById("repair-table-body");
const repairMessage = document.getElementById("repair-message");
const repairForm = document.getElementById("repair-form");
const repairFormContainer = document.getElementById("repair-form-container");
const repairFormTitle = document.getElementById("repair-form-title");
const repairFormError = document.getElementById("repair-form-error");
const repairWorkOrderSelect = document.getElementById("repair-work-order");
const repairComponentInput = document.getElementById("repair-component");
const repairDescriptionInput = document.getElementById("repair-description");
const repairMechanicInput = document.getElementById("repair-mechanic");
const repairSearch = document.getElementById("repair-search");
const repairHistoryContainer = document.getElementById("repair-history-container");
const repairHistoryContent = document.getElementById("repair-history-content");

let repairTasks = [];
let repairWorkOrders = [];
let editingRepairTaskId = null;

const repairStatusLabels = {
    pending: "Ожидает выполнения",
    in_progress: "В работе",
    completed: "Завершено",
    cancelled: "Отменено"
};

function getRepairError(data) {
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
        return data.detail.map(item => item.msg).join("; ");
    }
    return "Ошибка микросервиса «Прозрачный ремонт».";
}

async function loadRepairTasks() {
    repairTableBody.innerHTML =
        '<tr><td colspan="7">Загрузка данных...</td></tr>';

    try {
        const [tasksResponse, ordersResponse] = await Promise.all([
            fetch("/repair/tasks"),
            fetch("/work-orders/")
        ]);

        const tasks = await tasksResponse.json();
        const orders = await ordersResponse.json();

        if (!tasksResponse.ok) throw new Error(getRepairError(tasks));
        if (!ordersResponse.ok) throw new Error("Не удалось загрузить заказ-наряды.");

        repairTasks = tasks;
        repairWorkOrders = orders;

        populateRepairWorkOrders();
        renderRepairTasks();
    } catch (error) {
        repairTableBody.innerHTML =
            `<tr><td colspan="7">${escapeHTML(error.message)}</td></tr>`;
        showMessage(repairMessage, error.message, "error");
    }
}

function populateRepairWorkOrders() {
    repairWorkOrderSelect.innerHTML =
        '<option value="">Выберите заказ-наряд</option>';

    repairWorkOrders.forEach(order => {
        const option = document.createElement("option");
        option.value = order.id;
        option.textContent = `Заказ-наряд №${order.id}`;
        repairWorkOrderSelect.appendChild(option);
    });
}

function renderRepairTasks() {
    const query = repairSearch.value.trim().toLowerCase();

    const filtered = repairTasks.filter(task => {
        const text = [
            task.component_name,
            task.description,
            task.mechanic_name,
            task.work_order_id,
            task.status
        ].join(" ").toLowerCase();

        return text.includes(query);
    });

    if (!filtered.length) {
        repairTableBody.innerHTML =
            '<tr><td colspan="7">Ремонтные работы не найдены.</td></tr>';
        return;
    }

    repairTableBody.innerHTML = filtered.map(task => {
        const options = Object.entries(repairStatusLabels).map(([value, label]) =>
            `<option value="${value}" ${task.status === value ? "selected" : ""}>${label}</option>`
        ).join("");

        return `
            <tr>
                <td>${task.id}</td>
                <td>№${task.work_order_id}</td>
                <td>${escapeHTML(task.component_name)}</td>
                <td>${escapeHTML(task.description)}</td>
                <td>${escapeHTML(task.mechanic_name || "Не назначен")}</td>
                <td>
                    <select class="repair-status-select" data-id="${task.id}">
                        ${options}
                    </select>
                </td>
                <td>
                    <button class="table-button edit-button"
                        data-action="edit" data-id="${task.id}">Изменить</button>
                    <button class="table-button"
                        data-action="history" data-id="${task.id}">История</button>
                    <button class="table-button delete-button"
                        data-action="delete" data-id="${task.id}">Удалить</button>
                </td>
            </tr>
        `;
    }).join("");
}

function openCreateRepairForm() {
    editingRepairTaskId = null;
    repairForm.reset();
    repairFormTitle.textContent = "Добавление ремонтной работы";
    repairWorkOrderSelect.disabled = false;
    repairFormError.classList.add("hidden");
    repairFormContainer.classList.remove("hidden");
    repairHistoryContainer.classList.add("hidden");
}

function openEditRepairForm(task) {
    editingRepairTaskId = task.id;
    repairForm.reset();
    repairFormTitle.textContent = `Редактирование работы №${task.id}`;
    repairWorkOrderSelect.value = task.work_order_id;
    repairWorkOrderSelect.disabled = true;
    repairComponentInput.value = task.component_name;
    repairDescriptionInput.value = task.description;
    repairMechanicInput.value = task.mechanic_name || "";
    repairFormError.classList.add("hidden");
    repairFormContainer.classList.remove("hidden");
    repairHistoryContainer.classList.add("hidden");
}

function closeRepairForm() {
    repairFormContainer.classList.add("hidden");
    repairWorkOrderSelect.disabled = false;
    repairForm.reset();
    editingRepairTaskId = null;
}

repairForm.addEventListener("submit", async event => {
    event.preventDefault();

    const editing = editingRepairTaskId !== null;

    const data = editing
        ? {
            description: repairDescriptionInput.value.trim(),
            mechanic_name: repairMechanicInput.value.trim() || null
        }
        : {
            work_order_id: Number(repairWorkOrderSelect.value),
            component_name: repairComponentInput.value.trim(),
            description: repairDescriptionInput.value.trim(),
            mechanic_name: repairMechanicInput.value.trim() || null
        };

    if (!editing && !data.work_order_id) {
        showMessage(repairFormError, "Выберите заказ-наряд.", "error");
        return;
    }

    try {
        const response = await fetch(
            editing
                ? `/repair/tasks/${editingRepairTaskId}`
                : "/repair/tasks",
            {
                method: editing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data)
            }
        );

        const result = await response.json();
        if (!response.ok) throw new Error(getRepairError(result));

        closeRepairForm();
        await loadRepairTasks();

        showMessage(
            repairMessage,
            editing ? "Работа обновлена." : "Ремонтная работа создана.",
            "success"
        );
    } catch (error) {
        showMessage(repairFormError, error.message, "error");
    }
});

async function changeRepairStatus(task, status) {
    if (status === task.status) return;

    const comment = prompt(
        "Комментарий к изменению статуса:",
        "Статус ремонтной работы изменён"
    );

    if (comment === null) {
        renderRepairTasks();
        return;
    }

    try {
        const response = await fetch(
            `/repair/tasks/${task.id}/status`,
            {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    status: status,
                    changed_by: task.mechanic_name || "Администратор",
                    comment: comment.trim() || null
                })
            }
        );

        const result = await response.json();
        if (!response.ok) throw new Error(getRepairError(result));

        await loadRepairTasks();
        showMessage(
            repairMessage,
            `Статус работы №${task.id} изменён.`,
            "success"
        );
    } catch (error) {
        renderRepairTasks();
        showMessage(repairMessage, error.message, "error");
    }
}

async function showRepairHistory(taskId) {
    try {
        const response = await fetch(`/repair/tasks/${taskId}/history`);
        const history = await response.json();

        if (!response.ok) throw new Error(getRepairError(history));

        if (!history.length) {
            repairHistoryContent.textContent = "История изменений пуста.";
        } else {
            repairHistoryContent.innerHTML = `
                <div class="table-container">
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Дата</th>
                                <th>Старый статус</th>
                                <th>Новый статус</th>
                                <th>Комментарий</th>
                                <th>Изменил</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${history.map(item => `
                                <tr>
                                    <td>${escapeHTML(new Date(item.changed_at).toLocaleString("ru-RU"))}</td>
                                    <td>${escapeHTML(repairStatusLabels[item.old_status] || "Создание")}</td>
                                    <td>${escapeHTML(repairStatusLabels[item.new_status] || item.new_status)}</td>
                                    <td>${escapeHTML(item.comment || "—")}</td>
                                    <td>${escapeHTML(item.changed_by)}</td>
                                </tr>
                            `).join("")}
                        </tbody>
                    </table>
                </div>
            `;
        }

        repairHistoryContainer.classList.remove("hidden");
    } catch (error) {
        showMessage(repairMessage, error.message, "error");
    }
}

repairTableBody.addEventListener("change", event => {
    if (!event.target.matches(".repair-status-select")) return;

    const task = repairTasks.find(
        item => item.id === Number(event.target.dataset.id)
    );

    if (task) changeRepairStatus(task, event.target.value);
});

repairTableBody.addEventListener("click", async event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);
    const task = repairTasks.find(item => item.id === id);
    if (!task) return;

    if (button.dataset.action === "edit") {
        openEditRepairForm(task);
    }

    if (button.dataset.action === "history") {
        await showRepairHistory(id);
    }

    if (button.dataset.action === "delete") {
        if (!confirm(`Удалить ремонтную работу №${id}?`)) return;

        try {
            const response = await fetch(`/repair/tasks/${id}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                const result = await response.json();
                throw new Error(getRepairError(result));
            }

            await loadRepairTasks();
            showMessage(repairMessage, "Ремонтная работа удалена.", "success");
        } catch (error) {
            showMessage(repairMessage, error.message, "error");
        }
    }
});

document.getElementById("add-repair-task").addEventListener(
    "click", openCreateRepairForm
);

document.getElementById("refresh-repair").addEventListener(
    "click", loadRepairTasks
);

document.getElementById("cancel-repair-form").addEventListener(
    "click", closeRepairForm
);

document.getElementById("close-repair-history").addEventListener(
    "click", () => repairHistoryContainer.classList.add("hidden")
);

repairSearch.addEventListener("input", renderRepairTasks);

// Навигация
navLinks.forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        openPage(link.dataset.page);
    });
});

moduleCards.forEach(card => {
    card.addEventListener("click", () => {
        openPage(card.dataset.page);
    });
});

document.getElementById("back-home").addEventListener("click", () => {
    openPage("dashboard");
});

// Начальная страница
openPage("dashboard");
