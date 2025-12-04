// Copyright Año Actual
// document.getElementById("year").innerHTML = new Date().getFullYear();

document.addEventListener("DOMContentLoaded", function () {
  // Botón Subir Foto
  let btnUpload = $("#upload_file"),
    btnOuter = $(".button_outer");

  btnUpload.on("change", function (e) {
    let ext = btnUpload.val().split(".").pop().toLowerCase();

    if ($.inArray(ext, ["gif", "png", "jpg", "jpeg"]) == -1) {
      $(".error_msg").text("No es una imagen de foto...");
    } else {
      $(".error_msg").text("");
      btnOuter.addClass("subiendo_archivo");

      setTimeout(function () {
        btnOuter.addClass("archivo_subido");
      }, 3000);

      let uploadedFile = URL.createObjectURL(e.target.files[0]);
      setTimeout(function () {
        $("#uploaded_view")
          .append('<img src="' + uploadedFile + '" />')
          .addClass("show");
      }, 3500);
    }
  });
  $(".file_remove").on("click", function (e) {
    $("#uploaded_view").removeClass("show");
    $("#uploaded_view").find("img").remove();
    btnOuter.removeClass("file_uploading");
    btnOuter.removeClass("file_uploaded");
  });

  // Contenedor de Redes Sociales
  const contenedor = document.getElementById("contenedorRedesSociales");
  const botonAgregar = document.getElementById("agregarRedesSociales");

  if (botonAgregar) {
    botonAgregar.addEventListener("click", function () {
      const nuevoDiv = document.createElement("div");
      nuevoDiv.className = "input-group mt-2";
      const nuevoInput = document.createElement("input");
      nuevoInput.type = "text";
      nuevoInput.className = "form-control";
      nuevoInput.placeholder = "Escribe tu nombre de usuario en redes sociales";
      const botonEliminar = document.createElement("button");
      botonEliminar.className = "btn btn-danger";
      botonEliminar.innerHTML = "<i class='fa-solid fa-trash-can'></i>";
      nuevoDiv.appendChild(nuevoInput);
      nuevoDiv.appendChild(botonEliminar);
      contenedor.appendChild(nuevoDiv);
      botonEliminar.addEventListener("click", function () {
        nuevoDiv.remove();
      });
    });
  }

  // --- API INTEGRATION & LOGIC ---
  const API_URL = "http://localhost:3000/api";

  function getSocialIcon(url) {
    if (url.includes("facebook"))
      return '<i class="fa-brands fa-facebook"></i>';
    if (url.includes("twitter") || url.includes("x.com"))
      return '<i class="fa-brands fa-twitter"></i>';
    if (url.includes("linkedin"))
      return '<i class="fa-brands fa-linkedin"></i>';
    if (url.includes("instagram"))
      return '<i class="fa-brands fa-instagram"></i>';
    return '<i class="fa-solid fa-globe"></i>';
  }

  function getPhoneIcon(phone) {
    // Remove non-digits
    const digits = phone.replace(/\D/g, "");
    // Check if starts with 3 (Mobile in Colombia) or 60 (Fixed)
    if (digits.startsWith("3")) return '<i class="fa-brands fa-whatsapp"></i>';
    return '<i class="fa-solid fa-phone"></i>';
  }

  function isWhatsAppNumber(phone) {
    const digits = phone.replace(/\D/g, "");
    // Colombian mobile numbers start with 3
    return digits.startsWith("3");
  }

  // Global Lightbox Function
  window.openLightbox = function (url, title, desc) {
    const lightboxId = "custom-lightbox";
    let lightbox = document.getElementById(lightboxId);

    if (!lightbox) {
      lightbox = document.createElement("div");
      lightbox.id = lightboxId;
      lightbox.style.cssText = `
        position: fixed; top: 0; left: 0; width: 100%; height: 100%;
        background: rgba(0,0,0,0.9); z-index: 10000; display: flex;
        flex-direction: column; align-items: center; justify-content: center;
      `;
      lightbox.innerHTML = `
        <button style="position: absolute; top: 20px; right: 30px; background: none; border: none; color: white; font-size: 30px; cursor: pointer;" onclick="document.getElementById('${lightboxId}').remove()">×</button>
        <img id="lb-img" src="" style="max-width: 90%; max-height: 80vh; object-fit: contain; border: 2px solid white;">
        <div class="text-white text-center mt-3" style="max-width: 80%;">
          <h4 id="lb-title"></h4>
          <p id="lb-desc"></p>
        </div>
      `;
      document.body.appendChild(lightbox);
    }

    // Handle both relative and absolute URLs
    const imgSrc = url.startsWith("http")
      ? url
      : `http://localhost:3000/${url}`;
    document.getElementById("lb-img").src = imgSrc;
    document.getElementById("lb-title").textContent = title;
    document.getElementById("lb-desc").textContent = desc;
  };

  // 1. Load Dynamic Data (Document Types & Programs)
  async function loadDynamicData() {
    if (!document.getElementById("document-type")) return;

    // Load Document Types
    try {
      const res = await fetch(`${API_URL}/tipos-documento`);
      const types = await res.json();
      const docSelect = document.getElementById("document-type");
      types.forEach((t) => {
        const opt = document.createElement("option");
        opt.value = t.id;
        opt.textContent = `(${t.abreviatura}) ${t.nombre}`;
        docSelect.appendChild(opt);
      });
    } catch (e) {
      console.error("Error loading doc types", e);
    }

    // Load Programs
    try {
      const res = await fetch(`${API_URL}/programas`);
      const programs = await res.json();
      const progSelect = document.getElementById("graduado");

      if (progSelect) {
        // Group by Unit
        let currentUnit = "";
        programs.forEach((p) => {
          if (p.unidad_nombre !== currentUnit) {
            currentUnit = p.unidad_nombre;
            const optGroup = document.createElement("option");
            optGroup.disabled = true;
            optGroup.style.color = "#ffffff";
            optGroup.style.backgroundColor = "#ffc000";
            optGroup.style.fontWeight = "bold";
            optGroup.textContent = currentUnit;
            progSelect.appendChild(optGroup);
          }
          const opt = document.createElement("option");
          opt.value = p.nombre;
          opt.textContent = p.nombre;
          progSelect.appendChild(opt);
        });
      }
    } catch (e) {
      console.error("Error loading programs", e);
    }
  }

  loadDynamicData();

  // Residence Logic
  const paisSelect = document.getElementById("pais_residencia");
  const ciudadSelect = document.getElementById("ciudad_residencia");

  if (paisSelect && ciudadSelect) {
    const countriesAndCities = {
      Colombia: [
        "Bogotá",
        "Medellín",
        "Cali",
        "Barranquilla",
        "Cartagena",
        "Roldanillo",
        "Zarzal",
        "La Unión",
        "Tuluá",
        "Buga",
        "Palmira",
        "Buenaventura",
        "Pereira",
        "Manizales",
        "Armenia",
      ],
      "Estados Unidos": [
        "New York",
        "Los Angeles",
        "Chicago",
        "Miami",
        "Houston",
      ],
      España: ["Madrid", "Barcelona", "Valencia", "Sevilla"],
      México: ["Ciudad de México", "Guadalajara", "Monterrey", "Cancún"],
      Otro: ["Otra Ciudad"],
    };

    // Populate Countries
    Object.keys(countriesAndCities).forEach((country) => {
      const opt = document.createElement("option");
      opt.value = country;
      opt.textContent = country;
      paisSelect.appendChild(opt);
    });

    // Handle Change
    paisSelect.addEventListener("change", function () {
      const country = this.value;
      ciudadSelect.innerHTML =
        '<option value="">Seleccionar Ciudad...</option>';

      if (country && countriesAndCities[country]) {
        ciudadSelect.disabled = false;
        countriesAndCities[country].forEach((city) => {
          const opt = document.createElement("option");
          opt.value = city;
          opt.textContent = city;
          ciudadSelect.appendChild(opt);
        });
      } else {
        ciudadSelect.disabled = true;
      }
    });
  }

  // 2. Multiple Program Selection Logic
  const selectedPrograms = new Set();
  const selectPrograma = document.getElementById("graduado");
  const badgeContainer = document.getElementById("program-badges");

  if (selectPrograma && badgeContainer) {
    selectPrograma.addEventListener("change", function () {
      const selectedProgram = this.value;
      if (!selectedProgram || selectedProgram.includes("-- Seleccionar"))
        return;

      // Add to Set
      selectedPrograms.add(selectedProgram);
      renderProgramBadges();

      // Reset select to default
      this.value = "";
    });
  }

  function renderProgramBadges() {
    badgeContainer.innerHTML = "";
    selectedPrograms.forEach((prog) => {
      let badgeClass = "bg-warning-subtle text-success-emphasis";
      let cicloText = "Profesional Universitario";

      if (prog.includes("Técnico") || prog.includes("Técnica")) {
        badgeClass = "bg-warning-subtle text-primary-emphasis";
        cicloText = "Técnico";
      } else if (prog.includes("Tecnología")) {
        badgeClass = "bg-warning-subtle text-warning-emphasis";
        cicloText = "Tecnólogo";
      } else if (prog.includes("Especialización")) {
        badgeClass = "bg-warning-subtle text-danger-emphasis";
        cicloText = "Especialización";
      }

      const badge = document.createElement("span");
      badge.className = `badge ${badgeClass} rounded-pill me-2 mb-2`;
      badge.style.cursor = "pointer";
      badge.title = "Click para eliminar";

      let programName = prog;
      const prefixes = [
        "Técnico Profesional en ",
        "Técnica Profesional en ",
        "Tecnología en ",
        "Profesional en ",
        "Especialización en ",
      ];
      prefixes.forEach((prefix) => {
        if (programName.startsWith(prefix))
          programName = programName.substring(prefix.length);
      });

      badge.innerHTML = `${cicloText} en ${programName} <i class="fa-solid fa-xmark ms-1"></i>`;
      badge.onclick = () => {
        selectedPrograms.delete(prog);
        renderProgramBadges();
      };
      badgeContainer.appendChild(badge);
    });
  }

  // 3. Conditional Fields Logic
  const siTrabaja = document.getElementById("si_trabaja");
  const noTrabaja = document.getElementById("no_trabaja");
  const empleado = document.getElementById("empleado");
  const autonomo = document.getElementById("autonomo");
  const profesionInput = document.getElementById("profesion");

  function toggleWorkFields() {
    const isWorking = siTrabaja.checked;
    empleado.disabled = !isWorking;
    autonomo.disabled = !isWorking;
    profesionInput.disabled = !isWorking;

    if (!isWorking) {
      empleado.checked = false;
      autonomo.checked = false;
      profesionInput.value = "";
    }
  }

  if (siTrabaja && noTrabaja) {
    // Initial state
    toggleWorkFields();

    siTrabaja.addEventListener("change", function () {
      if (this.checked) noTrabaja.checked = false;
      else noTrabaja.checked = true; // Force one selection
      toggleWorkFields();
    });

    noTrabaja.addEventListener("change", function () {
      if (this.checked) siTrabaja.checked = false;
      else siTrabaja.checked = true;
      toggleWorkFields();
    });
    noTrabaja.addEventListener("change", function () {
      if (this.checked) siTrabaja.checked = false;
      else siTrabaja.checked = true;
      toggleWorkFields();
    });
  }

  // Entrepreneurship Logic
  const empSi = document.getElementById("emprendimiento_si");
  const empNo = document.getElementById("emprendimiento_no");
  const empDetails = document.getElementById("emprendimiento-details");
  const btnAddPhoto = document.getElementById("btn-add-photo");
  const fotosContainer = document.getElementById("fotos-container");

  if (empSi && empNo && empDetails) {
    function toggleEmpDetails() {
      if (empSi.checked) {
        empDetails.classList.remove("d-none");
        // Add required attributes
        document.getElementById("nombre_emprendimiento").required = true;
        document.getElementById("descripcion_emprendimiento").required = true;
      } else {
        empDetails.classList.add("d-none");
        // Remove required attributes
        document.getElementById("nombre_emprendimiento").required = false;
        document.getElementById("descripcion_emprendimiento").required = false;
      }
    }

    empSi.addEventListener("change", toggleEmpDetails);
    empNo.addEventListener("change", toggleEmpDetails);

    // Photo Logic
    let photoCount = 0;

    function addPhotoInput() {
      if (photoCount >= 4) return;

      const div = document.createElement("div");
      div.className = "card p-2 mb-2";
      div.innerHTML = `
              <div class="d-flex justify-content-between align-items-center mb-1">
                  <span class="fw-bold">Foto ${photoCount + 1}</span>
                  <button type="button" class="btn btn-danger btn-sm remove-photo">X</button>
              </div>
              <input type="file" class="form-control mb-1 emp-photo" accept="image/*" required>
              <input type="text" class="form-control emp-desc" placeholder="Descripción de la foto" required>
          `;

      div.querySelector(".remove-photo").addEventListener("click", function () {
        div.remove();
        photoCount--;
        btnAddPhoto.disabled = false;
        updatePhotoLabels();
      });

      fotosContainer.appendChild(div);
      photoCount++;

      if (photoCount >= 4) btnAddPhoto.disabled = true;
    }

    function updatePhotoLabels() {
      const cards = fotosContainer.querySelectorAll(".card");
      cards.forEach((card, index) => {
        card.querySelector("span").textContent = `Foto ${index + 1}`;
      });
    }

    if (btnAddPhoto) {
      btnAddPhoto.addEventListener("click", addPhotoInput);
    }
  }

  // 4. Handle Registration Form Submission
  const registerForm = document.querySelector("form");
  if (registerForm && window.location.pathname.includes("register.html")) {
    registerForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      // Validation: At least one program
      if (selectedPrograms.size === 0) {
        alert("Por favor selecciona al menos un programa de formación.");
        return;
      }

      const formData = new FormData();
      formData.append(
        "nombre_completo",
        document.getElementById("fullname").value
      );
      formData.append(
        "tipo_documento_id",
        document.getElementById("document-type").value
      );
      formData.append(
        "documento_identidad",
        document.getElementById("document").value
      );
      formData.append(
        "pais_residencia",
        document.getElementById("pais_residencia").value
      );
      formData.append(
        "ciudad_residencia",
        document.getElementById("ciudad_residencia").value
      );
      formData.append(
        "fecha_grado",
        document.getElementById("fecha_graduado").value
      );
      formData.append(
        "trabaja_actualmente",
        document.getElementById("si_trabaja").checked
      );

      let tipoProfesion = "";
      if (document.getElementById("empleado").checked)
        tipoProfesion = "Empleado";
      if (document.getElementById("autonomo").checked)
        tipoProfesion = "Autónomo";
      formData.append("tipo_profesion", tipoProfesion);

      formData.append(
        "profesion_actual",
        document.getElementById("profesion").value
      );
      formData.append("telefono", document.getElementById("telefono").value);
      formData.append("email", document.getElementById("email").value);
      formData.append(
        "destacado_por",
        document.getElementById("destacadoPor").value
      );

      // Social Media
      const redes = [document.getElementById("redes_sociales").value];
      document
        .querySelectorAll("#contenedorRedesSociales input")
        .forEach((input) => {
          if (input.value) redes.push(input.value);
        });
      formData.append("redes_sociales", JSON.stringify(redes));

      // Cycles
      const ciclos = [];
      if (document.getElementById("tecnico").checked) ciclos.push("Técnico");
      if (document.getElementById("tecnologo").checked)
        ciclos.push("Tecnólogo");
      if (document.getElementById("universitario").checked)
        ciclos.push("Profesional Universitario");
      if (document.getElementById("especializacion").checked)
        ciclos.push("Especialización Universitaria");
      formData.append("ciclos_seleccionados", JSON.stringify(ciclos));

      // Programs
      formData.append(
        "programas_seleccionados",
        JSON.stringify(Array.from(selectedPrograms))
      );

      // File
      const fileInput = document.getElementById("upload_file");
      if (fileInput.files[0]) {
        formData.append("foto_perfil", fileInput.files[0]);
      }

      // Entrepreneurship Data
      if (document.getElementById("emprendimiento_si").checked) {
        formData.append("tiene_emprendimiento", "true");
        const tipo = document.getElementById("tipo_servicio").checked
          ? "Servicio"
          : "Producto";
        formData.append("tipo_emprendimiento", tipo);
        formData.append(
          "nombre_emprendimiento",
          document.getElementById("nombre_emprendimiento").value
        );
        formData.append(
          "descripcion_emprendimiento",
          document.getElementById("descripcion_emprendimiento").value
        );

        const photoInputs = document.querySelectorAll(".emp-photo");
        const descInputs = document.querySelectorAll(".emp-desc");
        const descripciones = [];

        photoInputs.forEach((input, index) => {
          if (input.files[0]) {
            formData.append("fotos_emprendimiento", input.files[0]);
            descripciones.push(descInputs[index].value);
          }
        });
        formData.append("descripciones_fotos", JSON.stringify(descripciones));
      } else {
        formData.append("tiene_emprendimiento", "false");
      }

      try {
        const response = await fetch(`${API_URL}/register`, {
          method: "POST",
          body: formData,
        });

        const result = await response.json();
        if (response.ok) {
          alert("Registro exitoso!");
          window.location.href = "index.html";
        } else {
          alert("Error: " + result.error);
        }
      } catch (error) {
        console.error("Error:", error);
        alert("Error al conectar con el servidor.");
      }
    });
  }

  // --- BLOG MANAGEMENT (Global Scope) ---
  const blogImageInput = document.getElementById("blog-image");
  const blogImagePreview = document.getElementById("blog-image-preview");
  const createBlogForm = document.getElementById("createBlogForm");

  // Initialize Quill editor
  // Initialize Quill editor
  var quill;
  if (
    document.getElementById("editor-container") &&
    typeof Quill !== "undefined"
  ) {
    quill = new Quill("#editor-container", {
      theme: "snow",
      modules: {
        toolbar: [
          [{ font: [] }],
          [{ header: [1, 2, 3, false] }],
          ["bold", "italic", "underline"],
          [{ list: "ordered" }, { list: "bullet" }],
          ["link", "image"],
          ["clean"],
        ],
      },
    });
  }

  // Event delegation for blog button clicks
  document.addEventListener("click", function (e) {
    const btnCreate = e.target.closest("#btn-create-blog");
    const btnBack = e.target.closest("#btn-back-to-blogs");
    const navCreateBlog = e.target.closest("#nav-create-blog");
    const btnEditBlog = e.target.closest(".btn-edit-blog");
    const myBlogsList = document.getElementById("my-blogs-list");
    const createBlogView = document.getElementById("create-blog-view");

    // Handle edit blog button
    if (btnEditBlog) {
      e.preventDefault();
      const blogId = btnEditBlog.getAttribute("data-blog-id");
      loadBlogForEdit(blogId);
    }

    // Handle "Crear Nuevo Blog" from dropdown menu
    if (navCreateBlog) {
      console.log("Nav Create Blog Clicked");
      e.preventDefault();
      // First show the blog section
      const blogSection = document.getElementById("blog");
      if (blogSection) {
        document
          .querySelectorAll(".content-section")
          .forEach((s) => s.classList.add("d-none"));
        blogSection.classList.remove("d-none");
      }
      // Then show the create form
      if (myBlogsList && createBlogView) {
        myBlogsList.classList.add("d-none");
        createBlogView.classList.remove("d-none");
      }
    }

    if (btnCreate) {
      console.log("Create Blog Button Clicked (Delegation)");
      e.preventDefault();
      if (myBlogsList && createBlogView) {
        myBlogsList.classList.add("d-none");
        createBlogView.classList.remove("d-none");
      }
    }

    if (btnBack) {
      console.log("Back to Blogs Button Clicked (Delegation)");
      e.preventDefault();
      if (myBlogsList && createBlogView) {
        createBlogView.classList.add("d-none");
        myBlogsList.classList.remove("d-none");
        loadMyBlogs();
      }
    }
  });

  // Helper function to generate URL-friendly slugs
  function generateSlug(title) {
    return title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove accents
      .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric with hyphens
      .replace(/^-+|-+$/g, ""); // Remove leading/trailing hyphens
  }

  // Load My Blogs Function
  async function loadMyBlogs() {
    console.log("loadMyBlogs function called");
    const container = document.getElementById("my-blogs-container");
    if (!container) {
      console.error("my-blogs-container not found");
      return;
    }

    // Show spinner
    container.innerHTML = `
      <div class="col-12 text-center py-5">
          <div class="spinner-border text-primary" role="status">
              <span class="visually-hidden">Cargando...</span>
          </div>
      </div>
    `;

    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      container.innerHTML =
        '<div class="col-12 text-danger text-center">No hay sesión activa.</div>';
      return;
    }

    try {
      const timeout = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Request timed out")), 5000)
      );

      const fetchPromise = fetch(`${API_URL}/my-blogs`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const response = await Promise.race([fetchPromise, timeout]);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const blogs = await response.json();
      console.log("Blogs loaded:", blogs);

      container.innerHTML = "";
      if (blogs.length === 0) {
        container.innerHTML = `
          <div class="col-12 text-center py-5">
              <div class="text-muted mb-3"><i class="fa-solid fa-newspaper fa-3x"></i></div>
              <h4>No hay blogs publicados aún.</h4>
          </div>
        `;
        return;
      }

      blogs.forEach((blog) => {
        const date = new Date(blog.created_at).toLocaleDateString();
        const slug = generateSlug(blog.titulo);
        const imageHtml = blog.imagen_url
          ? `<img src="http://localhost:3000/${blog.imagen_url}" class="card-img-top" style="height: 200px; object-fit: cover;" alt="${blog.titulo}">`
          : `<div class="bg-light d-flex align-items-center justify-content-center" style="height: 200px;"><i class="fa-solid fa-image fa-2x text-secondary"></i></div>`;

        const html = `
          <div class="col-md-6 col-lg-4 mb-4">
              <div class="card h-100 shadow-sm">
                  ${imageHtml}
                  <div class="card-body">
                      <div class="d-flex justify-content-between align-items-start mb-2">
                          <span class="badge bg-primary">${
                            blog.categoria || "General"
                          }</span>
                          <small class="text-muted">${date}</small>
                      </div>
                      <h5 class="card-title text-truncate" title="${
                        blog.titulo
                      }">${blog.titulo}</h5>
                      <p class="card-text small text-muted line-clamp-3">${blog.contenido.substring(
                        0,
                        100
                      )}...</p>
                      <div class="d-flex gap-2 mt-3">
                          <a href="blog.html?slug=${slug}&id=${
          blog.id
        }" class="btn btn-sm btn-outline-primary flex-fill" target="_blank">
                              <i class="fa-solid fa-eye me-1"></i>Ir al Blog
                          </a>
                          <button class="btn btn-sm btn-outline-secondary flex-fill btn-edit-blog" data-blog-id="${
                            blog.id
                          }">
                              <i class="fa-solid fa-pen me-1"></i>Editar
                          </button>
                      </div>
                  </div>
              </div>
          </div>
        `;
        container.insertAdjacentHTML("beforeend", html);
      });
    } catch (error) {
      console.error("Error loading blogs:", error);
      container.innerHTML = `<div class="col-12 text-danger text-center">Error al cargar tus blogs: ${error.message}</div>`;
    }
  }

  // Image Preview
  if (blogImageInput) {
    blogImageInput.addEventListener("change", function () {
      const file = this.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function (e) {
          blogImagePreview.innerHTML = `<img src="${e.target.result}" class="img-fluid rounded" style="max-height: 200px;">`;
        };
        reader.readAsDataURL(file);
      } else {
        blogImagePreview.innerHTML = "";
      }
    });
  }

  // Load blog data for editing
  async function loadBlogForEdit(blogId) {
    try {
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      const response = await fetch(`${API_URL}/blogs/${blogId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error("Error al cargar el blog");
      }

      const blog = await response.json();

      // Pre-fill form
      document.getElementById("titulo").value = blog.titulo;
      // document.getElementById("contenido").value = blog.contenido;
      quill.root.innerHTML = blog.contenido;
      document.getElementById("categoria").value = blog.categoria;

      // Show image preview if exists
      const blogImagePreview = document.getElementById("blog-image-preview");
      if (blog.imagen_url && blogImagePreview) {
        blogImagePreview.innerHTML = `<img src="http://localhost:3000/${blog.imagen_url}" class="img-fluid rounded" style="max-height: 200px;">`;
      }

      // Store blog ID in form for update
      const createBlogForm = document.getElementById("createBlogForm");
      if (createBlogForm) {
        createBlogForm.setAttribute("data-blog-id", blogId);
        createBlogForm.setAttribute("data-mode", "edit");

        // Update form title
        const formTitle = createBlogForm
          .closest(".col-lg-9")
          ?.querySelector("h1");
        if (formTitle) {
          formTitle.textContent = "Editar blog";
        }
      }

      // Show edit view
      const myBlogsList = document.getElementById("my-blogs-list");
      const createBlogView = document.getElementById("create-blog-view");
      if (myBlogsList && createBlogView) {
        myBlogsList.classList.add("d-none");
        createBlogView.classList.remove("d-none");
      }
    } catch (error) {
      console.error("Error loading blog for edit:", error);
      alert("Error al cargar el blog para editar");
    }
  }

  // Create/Update Blog Form Submit
  if (createBlogForm) {
    createBlogForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const submitBtn = this.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      const mode = this.getAttribute("data-mode") || "create";
      const blogId = this.getAttribute("data-blog-id");

      submitBtn.disabled = true;
      '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> ' +
        (mode === "edit" ? "Actualizando..." : "Publicando...");

      // Get content from Quill
      const contentInput = document.getElementById("contenido");
      contentInput.value = quill.root.innerHTML;

      const formData = new FormData(this);
      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      try {
        const url =
          mode === "edit" ? `${API_URL}/blogs/${blogId}` : `${API_URL}/blogs`;
        const method = mode === "edit" ? "PUT" : "POST";

        const response = await fetch(url, {
          method: method,
          headers: { Authorization: `Bearer ${token}` },
          body: formData,
        });

        const result = await response.json();

        if (response.ok) {
          alert(
            mode === "edit"
              ? "Blog actualizado exitosamente!"
              : "Blog publicado exitosamente!"
          );
          createBlogForm.reset();
          quill.setContents([]); // Clear Quill editor
          blogImagePreview.innerHTML = "";

          // Reset form mode
          createBlogForm.removeAttribute("data-blog-id");
          createBlogForm.removeAttribute("data-mode");

          // Reset form title
          const formTitle = createBlogForm
            .closest(".col-lg-9")
            ?.querySelector("h1");
          if (formTitle) {
            formTitle.textContent = "Crear un nuevo blog";
          }

          // Go back to list
          const createBlogView = document.getElementById("create-blog-view");
          const myBlogsList = document.getElementById("my-blogs-list");
          if (createBlogView && myBlogsList) {
            createBlogView.classList.add("d-none");
            myBlogsList.classList.remove("d-none");
          }
          loadMyBlogs();
        } else {
          alert("Error: " + result.error);
        }
      } catch (error) {
        console.error("Error saving blog:", error);
        alert("Error al guardar el blog.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  //  Helper function to create pagination HTML
  function createPaginationHTML(currentPage, totalPages) {
    if (totalPages <= 1) return "";

    let html = '<ul class="pagination justify-content-center">';
    const maxButtons = 5; // Maximum page buttons to show
    let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
    let endPage = Math.min(totalPages, startPage + maxButtons - 1);

    // Adjust start if we're near the end
    if (endPage - startPage < maxButtons - 1) {
      startPage = Math.max(1, endPage - maxButtons + 1);
    }

    // Previous button
    html += `
      <li class="page-item ${currentPage === 1 ? "disabled" : ""}">
        <a class="page-link" href="#" data-page="${
          currentPage - 1
        }">Anterior</a>
      </li>
    `;

    // First page
    if (startPage > 1) {
      html += `<li class="page-item"><a class="page-link" href="#" data-page="1">1</a></li>`;
      if (startPage > 2) {
        html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
      }
    }

    // Page numbers
    for (let i = startPage; i <= endPage; i++) {
      html += `
        <li class="page-item ${i === currentPage ? "active" : ""}">
          <a class="page-link" href="#" data-page="${i}">${i}</a>
        </li>
      `;
    }

    // Last page
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        html += `<li class="page-item disabled"><span class="page-link">...</span></li>`;
      }
      html += `<li class="page-item"><a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a></li>`;
    }

    // Next button
    html += `
      <li class="page-item ${currentPage === totalPages ? "disabled" : ""}">
        <a class="page-link" href="#" data-page="${
          currentPage + 1
        }">Siguiente</a>
      </li>
    `;
    html += "</ul>";
    return html;
  }

  // 5. Load Professional Profiles (Egresados)
  const cardsContainer = document.getElementById("egresados-container");
  if (cardsContainer) {
    let currentPage = 1;
    let currentFilters = {};

    async function loadEgresados(filters = {}, page = 1) {
      try {
        console.log("Iniciando carga de egresados...", filters, page);
        cardsContainer.innerHTML =
          '<div class="col-12 text-center"><p>Cargando egresados...</p></div>';

        // Store current state
        currentPage = page;
        currentFilters = filters;

        // Construct Query String
        const params = new URLSearchParams();
        if (filters.search) params.append("search", filters.search);
        if (filters.unidad) params.append("unidad", filters.unidad);
        if (filters.programa) params.append("programa", filters.programa);
        if (filters.pais) params.append("pais", filters.pais);
        if (filters.ciudad) params.append("ciudad", filters.ciudad);
        params.append("page", page);
        params.append("limit", 12);

        const response = await fetch(
          `${API_URL}/egresados?${params.toString()}`
        );
        console.log("Respuesta API:", response.status);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        const { data: egresados, total, totalPages } = result;
        console.log(
          "Egresados encontrados:",
          egresados.length,
          "Total:",
          total
        );

        cardsContainer.innerHTML = ""; // Clear loading message

        if (egresados.length === 0) {
          cardsContainer.innerHTML =
            '<div class="col-12 text-center"><p>No se encontraron egresados con los filtros seleccionados.</p></div>';
          document.getElementById("egresados-pagination").innerHTML = "";
          return;
        }

        egresados.forEach((egresado) => {
          const cardHTML = createCardHTML(egresado);
          cardsContainer.insertAdjacentHTML("beforeend", cardHTML);
          // Check if modal already exists to avoid duplicates
          if (!document.getElementById(`modal-${egresado.id}`)) {
            const modalHTML = createModalHTML(egresado);
            document.body.insertAdjacentHTML("beforeend", modalHTML);
          }
        });

        // Update pagination
        const paginationContainer = document.getElementById(
          "egresados-pagination"
        );
        if (paginationContainer) {
          paginationContainer.innerHTML = createPaginationHTML(
            page,
            totalPages
          );

          // Add event listeners to pagination buttons
          paginationContainer
            .querySelectorAll("a.page-link")
            .forEach((link) => {
              link.addEventListener("click", (e) => {
                e.preventDefault();
                const newPage = parseInt(link.dataset.page);
                if (
                  !isNaN(newPage) &&
                  newPage > 0 &&
                  newPage <= totalPages &&
                  newPage !== page
                ) {
                  loadEgresados(currentFilters, newPage);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              });
            });
        }
      } catch (error) {
        console.error("Error loading egresados:", error);
        cardsContainer.innerHTML = `<div class="col-12 text-center text-danger"><p>Error al cargar egresados: ${error.message}</p></div>`;
      }
    }

    // Initialize Filters
    async function initializeFilters() {
      const filterUnidad = document.getElementById("filter-unidad");
      const filterPrograma = document.getElementById("filter-programa");
      const filterPais = document.getElementById("filter-pais");
      const filterCiudad = document.getElementById("filter-ciudad");
      const btnApply = document.getElementById("btn-apply-filters");
      const btnClear = document.getElementById("btn-clear-filters");

      if (!filterUnidad || !filterPrograma) return;

      let programs = []; // Declare programs outside try block
      let populatePrograms = () => {}; // Define outside try block

      // Load Programs and Units
      try {
        const res = await fetch(`${API_URL}/programas`);
        programs = await res.json(); // Assign to the outer programs variable

        // Extract Unique Units
        const units = [...new Set(programs.map((p) => p.unidad_nombre))];
        units.forEach((u) => {
          const opt = document.createElement("option");
          opt.value = u;
          opt.textContent = u;
          filterUnidad.appendChild(opt);
        });

        // Populate Programs (Initially all)
        populatePrograms = (selectedUnit) => {
          filterPrograma.innerHTML =
            '<option value="">Todos los Programas</option>';
          const filteredPrograms = selectedUnit
            ? programs.filter((p) => p.unidad_nombre === selectedUnit)
            : programs;

          filteredPrograms.forEach((p) => {
            const opt = document.createElement("option");
            opt.value = p.nombre;
            opt.textContent = p.nombre;
            filterPrograma.appendChild(opt);
          });
        };
        populatePrograms("");
      } catch (e) {
        console.error("Error loading filter data", e);
      }

      // Load Countries and Cities
      const countriesAndCities = {
        Colombia: [
          "Bogotá",
          "Medellín",
          "Cali",
          "Barranquilla",
          "Cartagena",
          "Roldanillo",
          "Zarzal",
          "La Unión",
          "Tuluá",
          "Buga",
          "Palmira",
          "Buenaventura",
          "Pereira",
          "Manizales",
          "Armenia",
        ],
        "Estados Unidos": [
          "New York",
          "Los Angeles",
          "Chicago",
          "Miami",
          "Houston",
        ],
        España: ["Madrid", "Barcelona", "Valencia", "Sevilla"],
        México: ["Ciudad de México", "Guadalajara", "Monterrey", "Cancún"],
        Otro: ["Otra Ciudad"],
      };

      Object.keys(countriesAndCities).forEach((country) => {
        const opt = document.createElement("option");
        opt.value = country;
        opt.textContent = country;
        filterPais.appendChild(opt);
      });

      // Helper: Apply Filters
      const applyFilters = () => {
        const filters = {
          search: document.getElementById("filter-search").value,
          unidad: filterUnidad.value,
          programa: filterPrograma.value,
          pais: filterPais.value,
          ciudad: filterCiudad.value,
        };
        loadEgresados(filters, 1);
      };

      // Debounce function for search input
      function debounce(func, wait) {
        let timeout;
        return function (...args) {
          clearTimeout(timeout);
          timeout = setTimeout(() => func.apply(this, args), wait);
        };
      }

      // Event Listeners
      const searchInput = document.getElementById("filter-search");
      searchInput.addEventListener(
        "input",
        debounce(() => {
          applyFilters();
        }, 500)
      ); // 500ms delay

      filterUnidad.addEventListener("change", function () {
        populatePrograms(this.value);
        applyFilters();
      });

      filterPrograma.addEventListener("change", applyFilters);

      filterPais.addEventListener("change", function () {
        const country = this.value;
        filterCiudad.innerHTML = '<option value="">Todas las Ciudades</option>';

        if (country && countriesAndCities[country]) {
          filterCiudad.disabled = false;
          countriesAndCities[country].forEach((city) => {
            const opt = document.createElement("option");
            opt.value = city;
            opt.textContent = city;
            filterCiudad.appendChild(opt);
          });
        } else {
          filterCiudad.disabled = true;
        }
        applyFilters();
      });

      filterCiudad.addEventListener("change", applyFilters);

      // Removed btnApply listener since we are doing auto-filtering

      btnClear.addEventListener("click", () => {
        document.getElementById("filter-search").value = "";
        filterUnidad.value = "";
        filterPrograma.value = "";
        filterPais.value = "";
        filterCiudad.value = "";
        filterCiudad.disabled = true;
        // Reset programs
        populatePrograms("");

        loadEgresados();
      });
    }

    initializeFilters();

    function createCardHTML(egresado) {
      const photoUrl = egresado.foto_perfil
        ? `http://localhost:3000/${egresado.foto_perfil}`
        : "https://via.placeholder.com/120";
      const phoneIcon = getPhoneIcon(egresado.telefono);

      // Social Buttons
      let socialButtons = "";
      try {
        const redes = JSON.parse(egresado.redes_sociales);
        redes.forEach((url) => {
          socialButtons += `<a href="${url}" class="btn btn-primary me-1" target="_blank">${getSocialIcon(
            url
          )}</a>`;
        });
      } catch (e) {}

      // Programs (Show first one or summary)
      const programasStr = egresado.programas
        ? egresado.programas.join(", ")
        : "N/A";

      return `
                <div class="col-md-3 mb-4">
                    <div class="card text-center h-100">
                        <div class="card-body">
                            <img src="${photoUrl}" width="120" height="120" class="img-rounded object-fit-cover" alt="Foto perfil">
                            <h4 class="mt-2">${egresado.nombre_completo}</h4>
                            <h6 class="mt-2">Formación académica: </h6>
                            <span class="text-secondary">${programasStr}</span>
                            <p class="text-muted font-size-sm mt-2">${
                              egresado.profesion_actual ||
                              "No labora actualmente"
                            }</p>
                            ${
                              egresado.ciudad_residencia &&
                              egresado.pais_residencia
                                ? `<p class="text-muted small mb-2"><i class="fa-solid fa-location-dot me-1"></i>${egresado.ciudad_residencia}, ${egresado.pais_residencia}</p>`
                                : ""
                            }
                            <div class="px-4">
                                <h4>Contacto</h4>
                                <div class="d-flex justify-content-center align-items-center mb-2">
                                    <a href="tel:${
                                      egresado.telefono
                                    }" class="text-decoration-none text-dark me-2">
                                        ${phoneIcon} <span style="font-size: 13px;">${
        egresado.telefono
      }</span>
                                    </a>
                                </div>
                                <div class="d-flex justify-content-center align-items-center">
                                    <a href="mailto:${
                                      egresado.email
                                    }" class="text-decoration-none text-dark">
                                        <i class="fa-solid fa-envelope"></i> <span style="font-size: 13px;">${
                                          egresado.email
                                        }</span>
                                    </a>
                                </div>
                            </div>
                            <div class="px-4 mt-2">
                                ${socialButtons}
                            </div>
                            <hr>
                            <div class="px-4 mt-3">
                                <button type="button" class="btn btn-primary w-100" data-bs-toggle="modal" data-bs-target="#modal-${
                                  egresado.id
                                }">
                                    Ver Perfil
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
    }

    function createModalHTML(egresado) {
      const photoUrl = egresado.foto_perfil
        ? `http://localhost:3000/${egresado.foto_perfil}`
        : "https://via.placeholder.com/150";
      const phoneIcon = getPhoneIcon(egresado.telefono);

      const ciclosBadges = egresado.ciclos_realizados
        .map((c) => {
          let color = "primary";
          if (c.includes("Tecnólogo")) color = "warning";
          if (c.includes("Profesional")) color = "success";
          if (c.includes("Especialización")) color = "danger";
          return `<span class="badge text-bg-${color} fw-bold me-1">${c}</span>`;
        })
        .join("");

      const programasBadges = egresado.programas
        .map((p) => {
          return `<span class="badge bg-primary-subtle text-primary-emphasis rounded-pill mb-1 d-block text-wrap">${p}</span>`;
        })
        .join("");

      // Social Buttons
      let socialButtons = "";
      try {
        const redes = JSON.parse(egresado.redes_sociales || "[]");
        redes.forEach((url) => {
          socialButtons += `<a href="${url}" class="btn btn-primary me-1" target="_blank">${getSocialIcon(
            url
          )}</a>`;
        });
      } catch (e) {}

      // Emprendimientos HTML
      let emprendimientosHTML = "";
      if (egresado.emprendimientos && egresado.emprendimientos.length > 0) {
        const itemsHTML = egresado.emprendimientos
          .map((item) => {
            const fotos = JSON.parse(item.fotos || "[]");
            let fotosHTML = "";
            if (fotos.length > 0) {
              fotosHTML = `<div class="d-flex flex-wrap justify-content-center gap-2 mt-2">`;
              fotos.forEach((foto) => {
                fotosHTML += `
                          <div class="position-relative" style="cursor: pointer;" onclick="openLightbox('${foto.url.replace(
                            /\\/g,
                            "/"
                          )}', '${item.nombre}', '${foto.descripcion.replace(
                  /'/g,
                  "\\'"
                )}')">
                              <img src="http://localhost:3000/${foto.url.replace(
                                /\\/g,
                                "/"
                              )}" class="img-thumbnail" style="width: 80px; height: 80px; object-fit: cover;">
                          </div>
                      `;
              });
              fotosHTML += `</div>`;
            }

            return `
                  <div class="mb-3 p-2 border rounded">
                      <h6 class="fw-bold text-primary">${item.nombre} <span class="badge bg-secondary text-white" style="font-size: 0.7em;">${item.tipo}</span></h6>
                      <p class="small mb-1">${item.descripcion}</p>
                      ${fotosHTML}
                  </div>
              `;
          })
          .join("");

        emprendimientosHTML = `
              <div class="px-4 mt-3">
                  <h4>Emprendimientos</h4>
                  ${itemsHTML}
              </div>
          `;
      }

      return `
                <div class="modal fade" id="modal-${
                  egresado.id
                }" tabindex="-1" aria-hidden="true">
                    <div class="modal-dialog">
                        <div class="modal-content">
                            <div class="modal-header">
                                <h1 class="modal-title fs-5">Perfil de ${
                                  egresado.nombre_completo
                                }</h1>
                                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                            </div>
                            <div class="modal-body">
                                <div class="d-flex flex-column align-items-center text-center">
                                    <img src="${photoUrl}" alt="Foto" class="rounded-circle object-fit-cover" width="150" height="150">
                                    <div class="mt-4">
                                        <h4>${egresado.nombre_completo}</h4>
                                        <h6>Ciclo(s) de formación realizados</h6>
                                        <div class="mb-2">${ciclosBadges}</div>
                                        
                                        <h6 class="mt-2">Formación académica:</h6>
                                        ${programasBadges}
                                        
                                        <div class="text-center mt-3">
                                            <h4>Contacto</h4>
                                            <p>${phoneIcon} ${
        egresado.telefono
      }</p>
                                            <p><i class="fa-solid fa-envelope"></i> ${
                                              egresado.email
                                            }</p>

                                            <div class="mt-2">
                                                ${socialButtons}
                                            </div>
                                            ${
                                              egresado.ciudad_residencia &&
                                              egresado.pais_residencia
                                                ? `<p class="mt-3 text-muted"><i class="fa-solid fa-location-dot me-2"></i>${egresado.ciudad_residencia}, ${egresado.pais_residencia}</p>`
                                                : ""
                                            }
                                            <hr>
                                        </div>
                                    </div>
                                    <div class="px-4">
                                        <h4>Profesión</h4>
                                        <p class="text-secondary">${
                                          egresado.profesion_actual ||
                                          "No labora actualmente"
                                        } ${
        egresado.tipo_profesion ? "(" + egresado.tipo_profesion + ")" : ""
      }</p>
                                    </div>
                                    <div class="px-4">
                                        <h4>Como Egresado INTEP me destaco por:</h4>
                                        <span class="text-secondary">${
                                          egresado.destacado_por || ""
                                        }</span>
                                    </div>
                                    ${emprendimientosHTML}
                                </div>
                            </div>
                            <div class="modal-footer">
                                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
    }

    // Lightbox Function
    window.openLightbox = function (url, title, desc) {
      const lightboxId = "custom-lightbox";
      let lightbox = document.getElementById(lightboxId);

      if (!lightbox) {
        lightbox = document.createElement("div");
        lightbox.id = lightboxId;
        lightbox.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(0,0,0,0.9); z-index: 10000; display: flex;
                flex-direction: column; align-items: center; justify-content: center;
            `;
        lightbox.innerHTML = `
                <button style="position: absolute; top: 20px; right: 30px; background: none; border: none; color: white; font-size: 30px; cursor: pointer;" onclick="document.getElementById('${lightboxId}').remove()">×</button>
                <img id="lb-img" src="" style="max-width: 90%; max-height: 80vh; object-fit: contain; border: 2px solid white;">
                <div class="text-white text-center mt-3" style="max-width: 80%;">
                    <h4 id="lb-title"></h4>
                    <p id="lb-desc"></p>
                </div>
            `;
        document.body.appendChild(lightbox);
      }

      document.getElementById("lb-img").src = `http://localhost:3000/${url}`;
      document.getElementById("lb-title").textContent = title;
      document.getElementById("lb-desc").textContent = desc;
    };

    loadEgresados();
  }

  // 6. Handle Login
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const email = document.getElementById("floatingInput").value;
      const password = document.getElementById("floatingPassword").value;
      const rememberMe = document.getElementById("checkDefault").checked;

      try {
        const response = await fetch(`${API_URL}/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const result = await response.json();
        if (response.ok) {
          // Save token
          if (rememberMe) {
            localStorage.setItem("token", result.token);
          } else {
            sessionStorage.setItem("token", result.token);
          }
          window.location.href = "mi-perfil.html";
        } else {
          alert("Error: " + result.error);
        }
      } catch (error) {
        console.error("Error logging in:", error);
        alert("Error al iniciar sesión");
      }
    });
  }

  // 7. Handle Profile Page
  if (window.location.pathname.includes("mi-perfil.html")) {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (!token) {
      window.location.href = "signin.html";
      return;
    }

    // Logout
    const logoutBtn = document.getElementById("logoutBtn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", function () {
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
        window.location.href = "signin.html";
      });
    }

    // Dashboard Navigation - handle both nav-links and dropdown-items
    const navLinks = document.querySelectorAll(
      ".sidebar .nav-link[data-section]"
    );
    const dropdownItems = document.querySelectorAll(
      ".sidebar .dropdown-item[data-section]"
    );
    const sections = document.querySelectorAll(".content-section");

    // Function to switch sections
    function switchSection(targetId) {
      console.log("Switching to section:", targetId);
      // Hide all sections
      sections.forEach((s) => s.classList.add("d-none"));
      // Show target section
      const targetSection = document.getElementById(targetId);
      if (targetSection) {
        targetSection.classList.remove("d-none");
      }
    }

    // Handle regular nav links
    navLinks.forEach((link) => {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        // Remove active class from all links
        navLinks.forEach((l) => l.classList.remove("active"));
        // Add active class to clicked link
        this.classList.add("active");

        const targetId = this.getAttribute("data-section");
        switchSection(targetId);
      });
    });

    // Handle dropdown items
    dropdownItems.forEach((item) => {
      item.addEventListener("click", function (e) {
        e.preventDefault();
        const targetId = this.getAttribute("data-section");
        switchSection(targetId);

        // If it's the blog section, also load blogs
        if (targetId === "blog") {
          setTimeout(loadMyBlogs, 100);
        }
      });
    });

    // Load Profile Data & Dashboard Content
    async function loadProfile() {
      try {
        const response = await fetch(`${API_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const user = await response.json();

          // Sidebar & Header
          document.getElementById("sidebarProfileName").textContent =
            user.nombre_completo;
          if (user.foto_perfil) {
            document.getElementById(
              "sidebarProfileImage"
            ).src = `http://localhost:3000/${user.foto_perfil}`;
          }

          // Initialize Sidebar Toggle
          initSidebarToggle();

          // Summary Section
          document.getElementById("profileFullName").textContent =
            user.nombre_completo;
          if (user.foto_perfil) {
            document.getElementById(
              "profileMainImage"
            ).src = `http://localhost:3000/${user.foto_perfil}`;
          }

          // Cycles
          const cyclesContainer = document.getElementById("profileCycles");
          if (cyclesContainer) {
            const userCycles = user.ciclos_realizados || [];
            cyclesContainer.innerHTML = userCycles
              .map((c) => {
                let color = "primary";
                if (c.includes("Tecnólogo")) color = "warning";
                if (c.includes("Profesional")) color = "success";
                if (c.includes("Especialización")) color = "danger";
                return `<span class="badge text-bg-${color} fw-bold me-1">${c}</span>`;
              })
              .join("");
          }

          // Programs
          const programsContainer = document.getElementById("profilePrograms");
          if (programsContainer) {
            const userPrograms = user.programas || [];
            programsContainer.innerHTML = userPrograms
              .map(
                (p) =>
                  `<span class="badge bg-primary-subtle text-primary-emphasis rounded-pill mb-1 d-block text-wrap">${p}</span>`
              )
              .join("");
          }

          // Contact
          document.getElementById(
            "profilePhoneDisplay"
          ).innerHTML = `${getPhoneIcon(user.telefono)} ${user.telefono}`;
          document.getElementById(
            "profileEmailDisplay"
          ).innerHTML = `<i class="fa-solid fa-envelope"></i> ${user.email}`;

          // Social Media Display
          const socialDisplay = document.getElementById("profileSocialMedia");
          if (socialDisplay) {
            let redes = [];
            try {
              redes = JSON.parse(user.redes_sociales || "[]");
            } catch (e) {}
            socialDisplay.innerHTML = redes
              .map(
                (url) =>
                  `<a href="${url}" class="btn btn-primary me-1" target="_blank">${getSocialIcon(
                    url
                  )}</a>`
              )
              .join("");
          }

          // Residence Display
          const residenceDisplay = document.getElementById(
            "profileResidenceDisplay"
          );
          if (
            residenceDisplay &&
            user.pais_residencia &&
            user.ciudad_residencia
          ) {
            residenceDisplay.innerHTML = `<i class="fa-solid fa-location-dot me-2"></i>${user.ciudad_residencia}, ${user.pais_residencia}`;
          }

          // Profession
          document.getElementById("profileProfessionDisplay").textContent = `${
            user.profesion_actual || "No labora actualmente"
          } ${user.tipo_profesion ? "(" + user.tipo_profesion + ")" : ""}`;

          // Destacado
          document.getElementById("profileDestacadoDisplay").textContent =
            user.destacado_por || "";

          // Entrepreneurships Display (Reuse logic if possible or fetch)
          // We will fetch and display them in the container
          loadProfileEntrepreneurships(user.id);

          // Pre-fill Update Form
          document.getElementById("update_fullname").value =
            user.nombre_completo;
          document.getElementById("update_phone").value = user.telefono;
          document.getElementById("update_email").value = user.email;
          document.getElementById("update_profession").value =
            user.profesion_actual || "";
          document.getElementById("update_destacado").value =
            user.destacado_por || "";
          document.getElementById("update_document").value =
            user.documento_identidad || "";
          document.getElementById("update_fecha_grado").value = user.fecha_grado
            ? user.fecha_grado.split("T")[0]
            : "";

          // Document Type
          if (user.tipo_documento_id) {
            document.getElementById("document-type").value =
              user.tipo_documento_id;
          }

          // Work Status
          if (user.trabaja_actualmente) {
            document.getElementById("update_si_trabaja").checked = true;
            document.getElementById("update_no_trabaja").checked = false;
          } else {
            document.getElementById("update_si_trabaja").checked = false;
            document.getElementById("update_no_trabaja").checked = true;
          }
          toggleUpdateWorkFields(); // Helper function to be defined

          // Profession Type
          if (user.tipo_profesion === "Empleado")
            document.getElementById("update_empleado").checked = true;
          if (user.tipo_profesion === "Autónomo")
            document.getElementById("update_autonomo").checked = true;

          // Cycles
          const userCycles = user.ciclos_realizados || []; // Assuming backend returns names
          if (userCycles.includes("Técnico"))
            document.getElementById("update_tecnico").checked = true;
          if (userCycles.includes("Tecnólogo"))
            document.getElementById("update_tecnologo").checked = true;
          if (userCycles.includes("Profesional Universitario"))
            document.getElementById("update_universitario").checked = true;
          if (userCycles.includes("Especialización Universitaria"))
            document.getElementById("update_especializacion").checked = true;

          // Programs
          const userPrograms = user.programas || [];
          userPrograms.forEach((prog) => selectedUpdatePrograms.add(prog));
          renderUpdateProgramBadges();

          // Social Networks
          const socialContainer = document.getElementById(
            "contenedorRedesSociales"
          );
          socialContainer.innerHTML = ""; // Clear
          let redes = [];
          try {
            redes = JSON.parse(user.redes_sociales || "[]");
          } catch (e) {}

          redes.forEach((url) => addSocialInput(url));
          if (redes.length === 0) addSocialInput(""); // Add one empty if none

          // Profile Image Preview
          if (user.foto_perfil) {
            document.getElementById(
              "currentProfileImage"
            ).src = `http://localhost:3000/${user.foto_perfil}`;
          }

          // País y Ciudad de Residencia
          populateUpdateResidenceFields(
            user.pais_residencia,
            user.ciudad_residencia
          );

          // Load My Entrepreneurships
          loadMyEntrepreneurships(user.id);
        } else {
          // Token invalid or expired
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");
          window.location.href = "signin.html";
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      }
    }

    // Sidebar Toggle Functionality
    function initSidebarToggle() {
      const sidebar = document.getElementById("sidebarMenu");
      const toggleBtn = document.getElementById("sidebarToggle");
      const overlay = document.getElementById("sidebarOverlay");
      const menuLinks = document.querySelectorAll(
        "#sidebarMenu .nav-link, #sidebarMenu .dropdown-item"
      );

      if (!sidebar || !toggleBtn || !overlay) return;

      // Toggle sidebar on button click
      toggleBtn.addEventListener("click", function () {
        if (window.innerWidth < 768) {
          // Mobile: toggle show class and overlay
          sidebar.classList.toggle("show");
          overlay.classList.toggle("show");
        } else {
          // Desktop: toggle collapsed class
          sidebar.classList.toggle("collapsed");
        }
      });

      // Close sidebar when clicking overlay (mobile only)
      overlay.addEventListener("click", function () {
        sidebar.classList.remove("show");
        overlay.classList.remove("show");
      });

      // Close sidebar when menu item is clicked (mobile only)
      menuLinks.forEach((link) => {
        link.addEventListener("click", function () {
          if (window.innerWidth < 768) {
            sidebar.classList.remove("show");
            overlay.classList.remove("show");
          }
        });
      });

      // Reset sidebar state on window resize
      window.addEventListener("resize", function () {
        if (window.innerWidth >= 768) {
          // Desktop: ensure sidebar is visible and overlay is hidden
          overlay.classList.remove("show");
          if (!sidebar.classList.contains("collapsed")) {
            sidebar.classList.remove("show");
          }
        } else {
          // Mobile: ensure sidebar is hidden by default
          if (!sidebar.classList.contains("show")) {
            sidebar.classList.remove("show");
          }
        }
      });
    }

    loadProfile();

    async function loadProfileEntrepreneurships(userId) {
      const container = document.getElementById(
        "profileEntrepreneurshipsDisplay"
      );
      if (!container) return;

      try {
        const response = await fetch(`${API_URL}/productos-servicios`);
        const result = await response.json();
        const allItems = result.data || result; // Handle both paginated and non-paginated responses
        const myItems = allItems.filter((item) => item.egresado_id === userId);

        if (myItems.length > 0) {
          const itemsHTML = myItems
            .map((item) => {
              const fotos = JSON.parse(item.fotos || "[]");
              let fotosHTML = "";
              if (fotos.length > 0) {
                fotosHTML = `<div class="d-flex flex-wrap justify-content-center gap-2 mt-2">`;
                fotos.forEach((foto) => {
                  fotosHTML += `
                                  <div class="position-relative" style="cursor: pointer;" onclick="openLightbox('${foto.url.replace(
                                    /\\/g,
                                    "/"
                                  )}', '${
                    item.nombre
                  }', '${foto.descripcion.replace(/'/g, "\\'")}')">
                                      <img src="http://localhost:3000/${foto.url.replace(
                                        /\\/g,
                                        "/"
                                      )}" class="img-thumbnail" style="width: 80px; height: 80px; object-fit: cover;">
                                  </div>
                              `;
                });
                fotosHTML += `</div>`;
              }

              return `
                          <div class="mb-3 p-2 border rounded">
                              <h6 class="fw-bold text-primary">${item.nombre} <span class="badge bg-secondary text-white" style="font-size: 0.7em;">${item.tipo}</span></h6>
                              <p class="small mb-1">${item.descripcion}</p>
                              ${fotosHTML}
                          </div>
                      `;
            })
            .join("");

          container.innerHTML = `
                      <div class="mt-3">
                          <h4>Emprendimientos</h4>
                          ${itemsHTML}
                      </div>
                  `;
        } else {
          container.innerHTML = "";
        }
      } catch (e) {
        console.error("Error loading profile entrepreneurships", e);
      }
    }

    async function loadMyEntrepreneurships(userId) {
      const container = document.getElementById("my-products-container");
      if (!container) return;

      try {
        // Re-using the public endpoint but filtering in frontend for simplicity
        // (Ideal: backend endpoint /api/my-products)
        const response = await fetch(`${API_URL}/productos-servicios`);
        const result = await response.json();
        const allItems = result.data || result; // Handle both paginated and non-paginated responses
        const myItems = allItems.filter((item) => item.egresado_id === userId);

        container.innerHTML = "";
        if (myItems.length === 0) {
          container.innerHTML =
            '<div class="col-12"><p>No tienes emprendimientos registrados.</p></div>';
          return;
        }

        myItems.forEach((item) => {
          const fotos = JSON.parse(item.fotos || "[]");
          const thumb =
            fotos.length > 0
              ? `http://localhost:3000/${fotos[0].url}`
              : "https://via.placeholder.com/150";

          const html = `
                    <div class="col-md-4 mb-3">
                        <div class="card h-100">
                            <img src="${thumb}" class="card-img-top" style="height: 150px; object-fit: cover;">
                            <div class="card-body d-flex flex-column">
                                <h5 class="card-title">${item.nombre}</h5>
                                <span class="badge bg-secondary mb-2 align-self-center">${item.tipo}</span>
                                <p class="card-text small text-truncate">${item.descripcion}</p>
                                <button class="btn btn-primary btn-sm mt-auto view-emp-details" data-id="${item.id}">Ver más</button>
                            </div>
                        </div>
                    </div>
                 `;
          container.insertAdjacentHTML("beforeend", html);
        });

        // Add Event Listeners for "Ver más"
        document.querySelectorAll(".view-emp-details").forEach((btn) => {
          btn.addEventListener("click", function () {
            const id = parseInt(this.getAttribute("data-id"));
            const item = myItems.find((i) => i.id === id);
            if (item) showEntrepreneurshipModal(item);
          });
        });
      } catch (e) {
        console.error("Error loading my items", e);
      }
    }

    // Helper: Show Entrepreneurship Modal
    function showEntrepreneurshipModal(item) {
      document.getElementById("viewEmpTitle").textContent = item.nombre;
      document.getElementById("viewEmpType").textContent = item.tipo;
      document.getElementById("viewEmpDesc").textContent = item.descripcion;

      const gallery = document.getElementById("viewEmpGallery");
      gallery.innerHTML = "";
      const fotos = JSON.parse(item.fotos || "[]");
      fotos.forEach((foto) => {
        const img = document.createElement("img");
        img.src = `http://localhost:3000/${foto.url}`;
        img.className = "img-thumbnail";
        img.style.width = "100px";
        img.style.height = "100px";
        img.style.objectFit = "cover";
        img.style.cursor = "pointer";
        img.onclick = () =>
          window.openLightbox(foto.url, item.nombre, foto.descripcion);
        gallery.appendChild(img);
      });

      const modal = new bootstrap.Modal(
        document.getElementById("viewEntrepreneurshipModal")
      );
      modal.show();
    }

    // Helper: Add Social Input
    function addSocialInput(value) {
      const container = document.getElementById("contenedorRedesSociales");
      const div = document.createElement("div");
      div.className = "input-group mt-2";
      div.innerHTML = `
            <input type="text" class="form-control social-input" value="${value}" placeholder="URL perfil social">
            <button class="btn btn-danger remove-social" type="button"><i class="fa-solid fa-trash-can"></i></button>
        `;
      div
        .querySelector(".remove-social")
        .addEventListener("click", () => div.remove());
      container.appendChild(div);
    }
    document
      .getElementById("agregarRedesSociales")
      ?.addEventListener("click", () => addSocialInput(""));

    // Helper: Toggle Work Fields
    function toggleUpdateWorkFields() {
      const isWorking = document.getElementById("update_si_trabaja").checked;
      document.getElementById("update_empleado").disabled = !isWorking;
      document.getElementById("update_autonomo").disabled = !isWorking;
      document.getElementById("update_profession").disabled = !isWorking;
    }
    document
      .getElementById("update_si_trabaja")
      ?.addEventListener("change", function () {
        if (this.checked)
          document.getElementById("update_no_trabaja").checked = false;
        toggleUpdateWorkFields();
      });
    document
      .getElementById("update_no_trabaja")
      ?.addEventListener("change", function () {
        if (this.checked)
          document.getElementById("update_si_trabaja").checked = false;
        toggleUpdateWorkFields();
      });

    // Helper: Programs Logic (Update Form)
    const selectedUpdatePrograms = new Set();
    const updateProgSelect = document.getElementById("graduado");
    const updateBadgeContainer = document.getElementById("program-badges");

    if (updateProgSelect) {
      updateProgSelect.addEventListener("change", function () {
        const val = this.value;
        if (val && !val.includes("--")) {
          selectedUpdatePrograms.add(val);
          renderUpdateProgramBadges();
          this.value = "";
        }
      });
    }

    function renderUpdateProgramBadges() {
      if (!updateBadgeContainer) return;
      updateBadgeContainer.innerHTML = "";
      selectedUpdatePrograms.forEach((prog) => {
        const badge = document.createElement("span");
        badge.className = "badge bg-primary me-2 mb-2";
        badge.innerHTML = `${prog} <i class="fa-solid fa-xmark ms-1" style="cursor:pointer"></i>`;
        badge.querySelector("i").addEventListener("click", () => {
          selectedUpdatePrograms.delete(prog);
          renderUpdateProgramBadges();
        });
        updateBadgeContainer.appendChild(badge);
      });
    }

    // Helper: Populate País and Ciudad de Residencia for Update Form
    function populateUpdateResidenceFields(currentPais, currentCiudad) {
      const paisSelect = document.getElementById("update_pais_residencia");
      const ciudadSelect = document.getElementById("update_ciudad_residencia");

      if (!paisSelect || !ciudadSelect) return;

      const countriesAndCities = {
        Colombia: [
          "Bogotá",
          "Medellín",
          "Cali",
          "Barranquilla",
          "Cartagena",
          "Roldanillo",
          "Zarzal",
          "La Unión",
          "Tuluá",
          "Buga",
          "Palmira",
          "Buenaventura",
          "Pereira",
          "Manizales",
          "Armenia",
        ],
        "Estados Unidos": [
          "New York",
          "Los Angeles",
          "Chicago",
          "Miami",
          "Houston",
        ],
        España: ["Madrid", "Barcelona", "Valencia", "Sevilla"],
        México: ["Ciudad de México", "Guadalajara", "Monterrey", "Cancún"],
        Otro: ["Otra Ciudad"],
      };

      // Populate Countries
      Object.keys(countriesAndCities).forEach((country) => {
        const opt = document.createElement("option");
        opt.value = country;
        opt.textContent = country;
        paisSelect.appendChild(opt);
      });

      // Set current country if exists
      if (currentPais) {
        paisSelect.value = currentPais;
        // Enable and populate cities
        ciudadSelect.disabled = false;
        ciudadSelect.innerHTML =
          '<option value="">Seleccionar Ciudad...</option>';
        if (countriesAndCities[currentPais]) {
          countriesAndCities[currentPais].forEach((city) => {
            const opt = document.createElement("option");
            opt.value = city;
            opt.textContent = city;
            ciudadSelect.appendChild(opt);
          });
          // Set current city
          if (currentCiudad) {
            ciudadSelect.value = currentCiudad;
          }
        }
      }

      // Handle change event for country
      paisSelect.addEventListener("change", function () {
        const country = this.value;
        ciudadSelect.innerHTML =
          '<option value="">Seleccionar Ciudad...</option>';

        if (country && countriesAndCities[country]) {
          ciudadSelect.disabled = false;
          countriesAndCities[country].forEach((city) => {
            const opt = document.createElement("option");
            opt.value = city;
            opt.textContent = city;
            ciudadSelect.appendChild(opt);
          });
        } else {
          ciudadSelect.disabled = true;
        }
      });
    }

    // Handle Update Info
    const updateInfoForm = document.getElementById("updateInfoForm");
    if (updateInfoForm) {
      updateInfoForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const formData = new FormData();
        formData.append(
          "nombre_completo",
          document.getElementById("update_fullname").value
        );
        formData.append(
          "tipo_documento_id",
          document.getElementById("document-type").value
        );
        formData.append(
          "documento_identidad",
          document.getElementById("update_document").value
        );
        formData.append(
          "fecha_grado",
          document.getElementById("update_fecha_grado").value
        );
        formData.append(
          "trabaja_actualmente",
          document.getElementById("update_si_trabaja").checked
        );

        let tipoProfesion = "";
        if (document.getElementById("update_empleado").checked)
          tipoProfesion = "Empleado";
        if (document.getElementById("update_autonomo").checked)
          tipoProfesion = "Autónomo";
        formData.append("tipo_profesion", tipoProfesion);

        formData.append(
          "profesion_actual",
          document.getElementById("update_profession").value
        );
        formData.append(
          "telefono",
          document.getElementById("update_phone").value
        );
        formData.append("email", document.getElementById("update_email").value);
        formData.append(
          "destacado_por",
          document.getElementById("update_destacado").value
        );
        formData.append(
          "pais_residencia",
          document.getElementById("update_pais_residencia").value
        );
        formData.append(
          "ciudad_residencia",
          document.getElementById("update_ciudad_residencia").value
        );

        // Social
        const redes = [];
        document.querySelectorAll(".social-input").forEach((input) => {
          if (input.value) redes.push(input.value);
        });
        formData.append("redes_sociales", JSON.stringify(redes));

        // Cycles
        const ciclos = [];
        if (document.getElementById("update_tecnico").checked)
          ciclos.push("Técnico");
        if (document.getElementById("update_tecnologo").checked)
          ciclos.push("Tecnólogo");
        if (document.getElementById("update_universitario").checked)
          ciclos.push("Profesional Universitario");
        if (document.getElementById("update_especializacion").checked)
          ciclos.push("Especialización Universitaria");
        formData.append("ciclos_seleccionados", JSON.stringify(ciclos));

        // Programs
        formData.append(
          "programas_seleccionados",
          JSON.stringify(Array.from(selectedUpdatePrograms))
        );

        // Photo
        const fileInput = document.getElementById("update_foto");
        if (fileInput.files[0]) {
          formData.append("foto_perfil", fileInput.files[0]);
        }

        try {
          const response = await fetch(`${API_URL}/profile/update`, {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            body: formData,
          });

          if (response.ok) {
            alert("Información actualizada correctamente");
            loadProfile(); // Reload data
          } else {
            const res = await response.json();
            alert("Error al actualizar: " + (res.error || "Desconocido"));
          }
        } catch (e) {
          console.error(e);
          alert("Error de conexión");
        }
      });
    }

    // Handle Add Entrepreneurship
    const addEmpForm = document.getElementById("addEntrepreneurshipForm");
    const btnAddPhotoNew = document.getElementById("btn-add-photo-new");
    const newFotosContainer = document.getElementById("new-fotos-container");
    let newPhotoCount = 0;

    if (addEmpForm) {
      // Photo Logic for New Modal
      btnAddPhotoNew.addEventListener("click", function () {
        if (newPhotoCount >= 4) return;
        const div = document.createElement("div");
        div.className = "card p-2 mb-2";
        div.innerHTML = `
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <span class="fw-bold">Foto ${newPhotoCount + 1}</span>
                    <button type="button" class="btn btn-danger btn-sm remove-photo">X</button>
                </div>
                <input type="file" class="form-control mb-1 new-emp-photo" accept="image/*" required>
                <input type="text" class="form-control new-emp-desc" placeholder="Descripción de la foto" required>
            `;
        div
          .querySelector(".remove-photo")
          .addEventListener("click", function () {
            div.remove();
            newPhotoCount--;
            btnAddPhotoNew.disabled = false;
          });
        newFotosContainer.appendChild(div);
        newPhotoCount++;
        if (newPhotoCount >= 4) btnAddPhotoNew.disabled = true;
      });

      addEmpForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const formData = new FormData();

        const tipo = document.getElementById("new_tipo_servicio").checked
          ? "Servicio"
          : "Producto";
        formData.append("tipo_emprendimiento", tipo);
        formData.append(
          "nombre_emprendimiento",
          document.getElementById("new_nombre_emprendimiento").value
        );
        formData.append(
          "descripcion_emprendimiento",
          document.getElementById("new_descripcion_emprendimiento").value
        );

        const photoInputs = document.querySelectorAll(".new-emp-photo");
        const descInputs = document.querySelectorAll(".new-emp-desc");
        const descripciones = [];

        photoInputs.forEach((input, index) => {
          if (input.files[0]) {
            formData.append("fotos_emprendimiento", input.files[0]);
            descripciones.push(descInputs[index].value);
          }
        });
        formData.append("descripciones_fotos", JSON.stringify(descripciones));

        try {
          const response = await fetch(`${API_URL}/entrepreneurships`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          });

          if (response.ok) {
            alert("Emprendimiento agregado exitosamente");
            bootstrap.Modal.getInstance(
              document.getElementById("addEntrepreneurshipModal")
            ).hide();
            addEmpForm.reset();
            newFotosContainer.innerHTML = "";
            newPhotoCount = 0;
            btnAddPhotoNew.disabled = false;
            // Reload entrepreneurships
            const userRes = await fetch(`${API_URL}/profile`, {
              headers: { Authorization: `Bearer ${token}` },
            });
            const user = await userRes.json();
            loadMyEntrepreneurships(user.id);
          } else {
            const res = await response.json();
            alert("Error: " + (res.error || "Desconocido"));
          }
        } catch (e) {
          console.error(e);
          alert("Error de conexión");
        }
      });
    }

    // Change Password
    const changePasswordForm = document.getElementById("changePasswordForm");
    if (changePasswordForm) {
      changePasswordForm.addEventListener("submit", async function (e) {
        e.preventDefault();
        const oldPassword = document.getElementById("oldPassword").value;
        const newPassword = document.getElementById("newPassword").value;

        // Basic validation
        const passwordRegex =
          /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*])[A-Za-z\d!@#$%^&*]{8,}$/;
        if (!passwordRegex.test(newPassword)) {
          alert("La nueva contraseña no cumple con los requisitos.");
          return;
        }

        try {
          const response = await fetch(`${API_URL}/change-password`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ oldPassword, newPassword }),
          });

          const result = await response.json();
          if (response.ok) {
            alert("Contraseña actualizada exitosamente");
            changePasswordForm.reset();
          } else {
            alert("Error: " + result.error);
          }
        } catch (error) {
          console.error("Error changing password:", error);
          alert("Error al cambiar la contraseña");
        }
      });
    }
  }

  // 8. Load Products and Services
  const prodServContainer = document.getElementById(
    "productos-servicios-container"
  );
  if (prodServContainer) {
    let currentProdPage = 1;
    let currentProdFilters = {};

    async function loadProductosServicios(filters = {}, page = 1) {
      try {
        prodServContainer.innerHTML =
          '<div class="col-12 text-center"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Cargando...</span></div></div>';

        // Store current state
        currentProdPage = page;
        currentProdFilters = filters;

        const params = new URLSearchParams();
        if (filters.search) params.append("search", filters.search);
        if (filters.tipo) params.append("tipo", filters.tipo);
        if (filters.egresado) params.append("egresado", filters.egresado);
        if (filters.unidad) params.append("unidad", filters.unidad);
        if (filters.programa) params.append("programa", filters.programa);
        params.append("page", page);
        params.append("limit", 9);

        const response = await fetch(
          `${API_URL}/productos-servicios?${params.toString()}`
        );
        if (!response.ok) throw new Error("Error loading data");

        const result = await response.json();
        const { data: items, total, totalPages } = result;
        prodServContainer.innerHTML = "";

        if (items.length === 0) {
          prodServContainer.innerHTML =
            '<div class="col-12 text-center"><p>No se encontraron productos o servicios con los filtros seleccionados.</p></div>';
          document.getElementById("productos-pagination").innerHTML = "";
          return;
        }

        items.forEach((item) => {
          const fotos = JSON.parse(item.fotos || "[]");
          const mainImage =
            fotos.length > 0
              ? `http://localhost:3000/${fotos[0].url.replace(/\\/g, "/")}`
              : "https://via.placeholder.com/300x200?text=Sin+Imagen";

          const badgeColor =
            item.tipo === "Producto" ? "bg-success" : "bg-info";

          // Determine contact buttons
          const isWhatsApp = isWhatsAppNumber(item.telefono);
          let contactButtons = "";

          if (isWhatsApp) {
            // WhatsApp button with phone number
            contactButtons = `
              <a href="https://wa.me/57${item.telefono}" class="btn btn-success btn-sm w-100 mb-2" target="_blank">
                <i class="fa-brands fa-whatsapp me-1"></i> ${item.telefono}
              </a>
            `;
          } else {
            // Just show the phone number as text
            contactButtons = `
              <div class="text-center mb-2 text-muted">
                <i class="fa-solid fa-phone me-1"></i> ${item.telefono}
              </div>
            `;
          }

          // Email button
          contactButtons += `
            <a href="mailto:${item.email}" class="btn btn-outline-primary btn-sm w-100 mb-2">
              <i class="fa-solid fa-envelope me-1"></i> ${item.email}
            </a>
          `;

          const html = `
            <div class="col-md-6 col-lg-4 mb-4">
              <div class="card h-100 shadow-sm hover-shadow transition-all">
                <div class="position-relative">
                  <img src="${mainImage}" class="card-img-top object-fit-cover" style="height: 200px; cursor: pointer;" alt="${item.nombre}" onclick="openLightbox('${mainImage}', '${item.nombre}', '${item.descripcion}')">
                  <span class="position-absolute top-0 end-0 m-2 badge ${badgeColor}">${item.tipo}</span>
                </div>
                <div class="card-body">
                  <h5 class="card-title fw-bold text-primary">${item.nombre}</h5>
                  <p class="card-text text-muted small mb-2">
                    <i class="fa-solid fa-user me-1"></i> ${item.nombre_completo}
                  </p>
                  <p class="card-text">${item.descripcion}</p>
                </div>
                <div class="card-footer bg-transparent border-top-0">
                  <h6 class="text-muted mb-2"><i class="fa-solid fa-address-card me-1"></i>Contacto</h6>
                  ${contactButtons}
                  <button class="btn btn-primary btn-sm w-100" onclick="openLightbox('${mainImage}', '${item.nombre}', '${item.descripcion}')">
                    <i class="fa-solid fa-eye me-1"></i>Ver Detalle
                  </button>
                </div>
              </div>
            </div>
          `;
          prodServContainer.insertAdjacentHTML("beforeend", html);
        });

        // Update pagination
        const paginationContainer = document.getElementById(
          "productos-pagination"
        );
        if (paginationContainer) {
          paginationContainer.innerHTML = createPaginationHTML(
            page,
            totalPages
          );

          paginationContainer
            .querySelectorAll("a.page-link")
            .forEach((link) => {
              link.addEventListener("click", (e) => {
                e.preventDefault();
                const newPage = parseInt(link.dataset.page);
                if (
                  !isNaN(newPage) &&
                  newPage > 0 &&
                  newPage <= totalPages &&
                  newPage !== page
                ) {
                  loadProductosServicios(currentProdFilters, newPage);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              });
            });
        }
      } catch (error) {
        console.error(error);
        prodServContainer.innerHTML =
          '<div class="col-12 text-center text-danger">Error al cargar productos.</div>';
      }
    }

    // Initialize Product Filters
    async function initializeProductFilters() {
      const filterSearch = document.getElementById("filter-prod-search");
      const filterTipo = document.getElementById("filter-prod-tipo");
      const filterEgresado = document.getElementById("filter-prod-egresado");
      const filterUnidad = document.getElementById("filter-prod-unidad");
      const filterPrograma = document.getElementById("filter-prod-programa");
      const btnClear = document.getElementById("btn-clear-prod-filters");

      if (!filterUnidad || !filterPrograma) return;

      let programs = [];
      let populatePrograms = () => {};

      // Load Programs and Units
      try {
        const res = await fetch(`${API_URL}/programas`);
        programs = await res.json();

        const units = [...new Set(programs.map((p) => p.unidad_nombre))];
        units.forEach((u) => {
          const opt = document.createElement("option");
          opt.value = u;
          opt.textContent = u;
          filterUnidad.appendChild(opt);
        });

        populatePrograms = (selectedUnit) => {
          filterPrograma.innerHTML =
            '<option value="">Todos los Programas</option>';
          const filteredPrograms = selectedUnit
            ? programs.filter((p) => p.unidad_nombre === selectedUnit)
            : programs;

          filteredPrograms.forEach((p) => {
            const opt = document.createElement("option");
            opt.value = p.nombre;
            opt.textContent = p.nombre;
            filterPrograma.appendChild(opt);
          });
        };
        populatePrograms("");
      } catch (e) {
        console.error("Error loading filter data", e);
      }

      // Apply Filters Helper
      const applyFilters = () => {
        const filters = {
          search: filterSearch.value,
          tipo: filterTipo.value,
          egresado: filterEgresado.value,
          unidad: filterUnidad.value,
          programa: filterPrograma.value,
        };
        loadProductosServicios(filters, 1);
      };

      // Debounce
      function debounce(func, wait) {
        let timeout;
        return function (...args) {
          clearTimeout(timeout);
          timeout = setTimeout(() => func.apply(this, args), wait);
        };
      }

      // Event Listeners
      filterSearch.addEventListener("input", debounce(applyFilters, 500));
      filterEgresado.addEventListener("input", debounce(applyFilters, 500));
      filterTipo.addEventListener("change", applyFilters);

      filterUnidad.addEventListener("change", function () {
        populatePrograms(this.value);
        applyFilters();
      });

      filterPrograma.addEventListener("change", applyFilters);

      btnClear.addEventListener("click", () => {
        filterSearch.value = "";
        filterTipo.value = "";
        filterEgresado.value = "";
        filterUnidad.value = "";
        filterPrograma.value = "";
        populatePrograms("");
        loadProductosServicios();
      });
    }

    initializeProductFilters();
    loadProductosServicios();
  }

  // Load Public Blogs on blog.html
  const publicBlogsContainer = document.getElementById(
    "public-blogs-container"
  );
  if (publicBlogsContainer) {
    // Check if we need to show detail view or list view
    const urlParams = new URLSearchParams(window.location.search);
    const blogId = urlParams.get("id");

    let currentBlogsPage = 1;

    if (blogId) {
      loadBlogDetail(blogId);
    } else {
      loadPublicBlogs();
    }

    function generateSlug(title) {
      return title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "") // Remove non-alphanumeric characters
        .replace(/\s+/g, "-") // Replace spaces with hyphens
        .replace(/-+/g, "-"); // Replace multiple hyphens with a single hyphen
    }

    async function loadPublicBlogs(page = 1) {
      try {
        publicBlogsContainer.innerHTML =
          '<div class="col-12 text-center"><p>Cargando blogs...</p></div>';

        currentBlogsPage = page;

        const response = await fetch(`${API_URL}/blogs?page=${page}&limit=9`);
        const result = await response.json();
        const { data: blogs, total, totalPages } = result;

        publicBlogsContainer.innerHTML = "";

        if (blogs.length === 0) {
          publicBlogsContainer.innerHTML = `
            <div class="col-12 text-center py-5">
                <div class="text-muted mb-3"><i class="fa-solid fa-newspaper fa-3x"></i></div>
                <h4>No hay blogs publicados aún.</h4>
                <p>Sé el primero en compartir tu experiencia</p>
            </div>
          `;
          document.getElementById("blogs-pagination").innerHTML = "";
          return;
        }

        blogs.forEach((blog) => {
          const date = new Date(blog.created_at).toLocaleDateString();
          const slug = generateSlug(blog.titulo);
          const imageHtml = blog.imagen_url
            ? `<img src="http://localhost:3000/${blog.imagen_url}" class="card-img-top blog-image-clickable" style="height: 200px; object-fit: cover; cursor: pointer;" alt="${blog.titulo}" data-blog-id="${blog.id}">`
            : `<div class="bg-light d-flex align-items-center justify-content-center blog-image-clickable" style="height: 200px; cursor: pointer;" data-blog-id="${blog.id}"><i class="fa-solid fa-image fa-2x text-secondary"></i></div>`;

          const profilePhoto = blog.foto_perfil
            ? `http://localhost:3000/${blog.foto_perfil}`
            : "https://via.placeholder.com/30";

          const card = `
            <div class="col-md-6 col-lg-4 mb-4">
                <div class="card h-100 shadow-sm">
                    ${imageHtml}
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-2">
                            <span class="badge bg-primary">${
                              blog.categoria || "General"
                            }</span>
                            <small class="text-muted">${date}</small>
                        </div>
                        <h5 class="card-title blog-title-clickable" style="cursor: pointer;" data-blog-id="${
                          blog.id
                        }">${blog.titulo}</h5>
                        <p class="card-text small text-muted line-clamp-3">${blog.contenido.substring(
                          0,
                          100
                        )}...</p>
                        <div class="d-flex align-items-center mt-3">
                            <img src="${profilePhoto}" class="rounded-circle me-2" width="30" height="30" style="object-fit: cover;">
                            <small class="text-muted">${
                              blog.nombre_completo
                            }</small>
                        </div>
                    </div>
                </div>
            </div>
          `;
          publicBlogsContainer.insertAdjacentHTML("beforeend", card);
        });

        // Add click listeners for titles and images
        document.querySelectorAll(".blog-title-clickable").forEach((el) => {
          el.addEventListener("click", function () {
            const id = this.getAttribute("data-blog-id");
            const title = this.textContent;
            window.location.href = `blog.html?slug=${generateSlug(
              title
            )}&id=${id}`;
          });
        });

        document.querySelectorAll(".blog-image-clickable").forEach((el) => {
          el.addEventListener("click", function () {
            const id = this.getAttribute("data-blog-id");
            const card = this.closest(".card");
            const title = card.querySelector(
              ".blog-title-clickable"
            ).textContent;
            window.location.href = `blog.html?slug=${generateSlug(
              title
            )}&id=${id}`;
          });
        });

        // Update pagination
        const paginationContainer = document.getElementById("blogs-pagination");
        if (paginationContainer) {
          paginationContainer.innerHTML = createPaginationHTML(
            page,
            totalPages
          );

          paginationContainer
            .querySelectorAll("a.page-link")
            .forEach((link) => {
              link.addEventListener("click", (e) => {
                e.preventDefault();
                const newPage = parseInt(link.dataset.page);
                if (
                  !isNaN(newPage) &&
                  newPage > 0 &&
                  newPage <= totalPages &&
                  newPage !== page
                ) {
                  loadPublicBlogs(newPage);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              });
            });
        }
      } catch (error) {
        console.error("Error loading blogs:", error);
        publicBlogsContainer.innerHTML =
          '<div class="col-12 text-center text-danger">Error al cargar blogs</div>';
      }
    }

    async function loadBlogDetail(blogId) {
      try {
        publicBlogsContainer.innerHTML =
          '<div class="col-12 text-center"><p>Cargando blog...</p></div>';

        const response = await fetch(`${API_URL}/blogs/${blogId}`);
        if (!response.ok) {
          throw new Error("Blog no encontrado");
        }

        const blog = await response.json();
        const date = new Date(blog.created_at).toLocaleDateString();

        const imageHtml = blog.imagen_url
          ? `<img src="http://localhost:3000/${blog.imagen_url}" class="img-fluid rounded mb-4" style="max-height: 500px; width: 100%; object-fit: cover;" alt="${blog.titulo}">`
          : "";

        const profilePhoto = blog.foto_perfil
          ? `http://localhost:3000/${blog.foto_perfil}`
          : "https://via.placeholder.com/50";

        const detailHTML = `
          <div class="col-12">
              <div class="mb-4">
                  <a href="blog.html" class="btn btn-outline-secondary">
                      <i class="fa-solid fa-arrow-left me-2"></i>Volver a todos los blogs
                  </a>
              </div>
              <article class="bg-white p-4 rounded shadow-sm">
                  <div class="mb-3">
                      <span class="badge bg-primary">${
                        blog.categoria || "General"
                      }</span>
                      <small class="text-muted ms-2">${date}</small>
                  </div>
                  <h1 class="display-5 fw-bold mb-4">${blog.titulo}</h1>
                  ${imageHtml}
                  <div class="blog-content" style="white-space: pre-wrap; line-height: 1.8;">
                      ${blog.contenido}
                  </div>
                  <hr class="my-4">
                  <div class="d-flex align-items-center mb-4">
                      <img src="${profilePhoto}" class="rounded-circle me-3" width="60" height="60" style="object-fit: cover;">
                      <div>
                          <h5 class="mb-0">${blog.nombre_completo}</h5>
                          <small class="text-muted d-block">Autor</small>
                          ${
                            blog.programas_formacion
                              ? `<small class="text-primary fw-bold"><i class="fa-solid fa-graduation-cap me-1"></i>${blog.programas_formacion}</small>`
                              : ""
                          }
                      </div>
                  </div>
              </article>

              <!-- Comments Section -->
              <section class="mt-5">
                  <h3 class="mb-4">Comentarios</h3>
                  
                  <!-- Add Comment Form -->
                  <div class="card mb-4 shadow-sm">
                      <div class="card-body">
                          ${
                            localStorage.getItem("token") ||
                            sessionStorage.getItem("token")
                              ? `
                              <form id="commentForm">
                                  <div class="mb-3">
                                      <label for="commentContent" class="form-label">Deja tu comentario</label>
                                      <textarea class="form-control" id="commentContent" rows="3" required placeholder="Escribe aquí tu opinión..."></textarea>
                                  </div>
                                  <button type="submit" class="btn btn-primary">
                                      <i class="fa-solid fa-paper-plane me-2"></i>Publicar Comentario
                                  </button>
                              </form>
                              `
                              : `
                              <div class="text-center py-3">
                                  <p class="mb-2">Debes iniciar sesión para comentar.</p>
                                  <a href="signin.html" class="btn btn-outline-primary btn-sm">Iniciar Sesión</a>
                              </div>
                              `
                          }
                      </div>
                  </div>

                  <!-- Comments List -->
                  <div id="comments-list">
                      <div class="text-center py-3">
                          <div class="spinner-border text-primary spinner-border-sm" role="status">
                              <span class="visually-hidden">Cargando comentarios...</span>
                          </div>
                      </div>
                  </div>
              </section>
          </div>
        `;

        publicBlogsContainer.innerHTML = detailHTML;

        // Load Comments
        loadComments(blogId);

        // Handle Comment Submit
        const commentForm = document.getElementById("commentForm");
        if (commentForm) {
          commentForm.addEventListener("submit", function (e) {
            e.preventDefault();
            postComment(blogId);
          });
        }
      } catch (error) {
        console.error("Error loading blog detail:", error);
        publicBlogsContainer.innerHTML = `
          <div class="col-12 text-center">
              <div class="alert alert-danger">
                  <h4>Blog no encontrado</h4>
                  <p>El blog que buscas no existe o ha sido eliminado.</p>
                  <a href="blog.html" class="btn btn-primary">Volver a todos los blogs</a>
              </div>
          </div>
        `;
      }
    }

    async function loadComments(blogId) {
      const container = document.getElementById("comments-list");
      try {
        const response = await fetch(`${API_URL}/blogs/${blogId}/comments`);
        const comments = await response.json();

        container.innerHTML = "";

        if (comments.length === 0) {
          container.innerHTML =
            '<div class="text-muted text-center">No hay comentarios aún. ¡Sé el primero!</div>';
          return;
        }

        comments.forEach((comment) => {
          const date = new Date(comment.created_at).toLocaleString();
          const photo = comment.foto_perfil
            ? `http://localhost:3000/${comment.foto_perfil}`
            : "https://via.placeholder.com/40";

          const html = `
            <div class="d-flex mb-3 pb-3 border-bottom">
                <img src="${photo}" class="rounded-circle me-3" width="40" height="40" style="object-fit: cover;">
                <div class="flex-grow-1">
                    <div class="d-flex justify-content-between align-items-center mb-1">
                        <h6 class="mb-0 fw-bold">${comment.nombre_completo}</h6>
                        <small class="text-muted" style="font-size: 0.8rem;">${date}</small>
                    </div>
                    <p class="mb-0 text-secondary">${comment.contenido}</p>
                </div>
            </div>
          `;
          container.insertAdjacentHTML("beforeend", html);
        });
      } catch (error) {
        console.error("Error loading comments:", error);
        container.innerHTML =
          '<div class="text-danger text-center">Error al cargar comentarios.</div>';
      }
    }

    async function postComment(blogId) {
      const contentInput = document.getElementById("commentContent");
      const content = contentInput.value.trim();
      if (!content) return;

      const token =
        localStorage.getItem("token") || sessionStorage.getItem("token");
      if (!token) {
        alert("Debes iniciar sesión para comentar.");
        return;
      }

      const submitBtn = document.querySelector(
        "#commentForm button[type='submit']"
      );
      const originalText = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.innerHTML =
        '<span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Publicando...';

      try {
        const response = await fetch(`${API_URL}/blogs/${blogId}/comments`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ contenido: content }),
        });

        if (response.ok) {
          contentInput.value = "";
          loadComments(blogId); // Reload comments
        } else {
          const res = await response.json();
          alert("Error: " + (res.error || "No se pudo publicar el comentario"));
        }
      } catch (error) {
        console.error("Error posting comment:", error);
        alert("Error al conectar con el servidor.");
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    }
  }

  // 10. Floating Action Button Logic (Blog Page)
  const fabCreateBlog = document.getElementById("fab-create-blog");
  if (fabCreateBlog) {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      fabCreateBlog.classList.remove("d-none");
    }
  }

  // 11. Handle URL Params for Profile Actions (e.g., Open Create Blog)
  if (window.location.pathname.includes("mi-perfil.html")) {
    const urlParams = new URLSearchParams(window.location.search);
    const section = urlParams.get("section");
    const action = urlParams.get("action");

    if (section === "blog" && action === "create") {
      // Wait for DOM to be ready and logic to initialize
      setTimeout(() => {
        const blogLink = document.querySelector('[data-section="blog"]');
        const btnCreate = document.getElementById("btn-create-blog");

        if (blogLink) blogLink.click();
        if (btnCreate) btnCreate.click();
      }, 500);
    }
  }
});

// Header Profile Logic - Show profile or guest buttons
// ... existing code ...
// This runs outside the DOMContentLoaded to ensure it works on all pages
document.addEventListener("DOMContentLoaded", function () {
  const API_URL = "http://localhost:3000/api";

  function getSocialIcon(url) {
    if (url.includes("facebook"))
      return '<i class="fa-brands fa-facebook"></i>';
    if (url.includes("twitter") || url.includes("x.com"))
      return '<i class="fa-brands fa-twitter"></i>';
    if (url.includes("linkedin"))
      return '<i class="fa-brands fa-linkedin"></i>';
    if (url.includes("instagram"))
      return '<i class="fa-brands fa-instagram"></i>';
    return '<i class="fa-solid fa-globe"></i>';
  }

  async function updateHeaderAuth() {
    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    const guestButtons = document.getElementById("guest-buttons");
    const userProfile = document.getElementById("user-profile");
    const headerLogoutBtn = document.getElementById("header-logout-btn");

    if (!guestButtons || !userProfile) return;

    if (token) {
      // User is logged in - fetch profile and show dropdown
      try {
        const response = await fetch(`${API_URL}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
          const user = await response.json();

          // Update profile image
          const profileImage = document.getElementById("header-profile-image");
          if (user.foto_perfil) {
            profileImage.src = `http://localhost:3000/${user.foto_perfil}`;
          }

          // Update profile name
          const profileName = document.getElementById("header-profile-name");
          if (profileName) {
            profileName.textContent = user.nombre_completo;
          }

          // Hide guest buttons, show user profile
          guestButtons.classList.add("d-none");
          userProfile.classList.remove("d-none");

          // Handle logout
          if (headerLogoutBtn) {
            headerLogoutBtn.addEventListener("click", function (e) {
              e.preventDefault();
              localStorage.removeItem("token");
              sessionStorage.removeItem("token");
              window.location.reload();
            });
          }
        } else {
          // Token is invalid, remove it
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");
        }
      } catch (error) {
        console.error("Error loading user profile for header:", error);
      }
    } else {
      // Guest - show login/register buttons
      guestButtons.classList.remove("d-none");
      userProfile.classList.add("d-none");
    }
  }

  // Run on all pages except mi-perfil.html and authentication pages
  const currentPath = window.location.pathname;
  const excludedPages = [
    "mi-perfil.html",
    "signin.html",
    "register.html",
    "forgot-password.html",
    "reset-password.html",
  ];

  const shouldShowHeader = !excludedPages.some((page) =>
    currentPath.includes(page)
  );

  if (shouldShowHeader) {
    updateHeaderAuth();
  }
});
