(() => {
  "use strict";

  function initContactForm() {
    const form = document.querySelector("#contact-details-form");
    const results = document.querySelector("#contact-form-results");

    if (!form || !results) {
      return;
    }

    const submitButton = form.querySelector('button[type="submit"]');
    const clearButton = form.querySelector(".clear-form-button");
    const requiredFields = Array.from(form.querySelectorAll("[required]"));
    const touchedFields = new Set();
    const phoneField = form.elements.phone;

    function getErrorMessage(field) {
      const value = field.value.trim();

      if (!value) {
        return "This field is required.";
      }

      if (field.name === "firstName" || field.name === "lastName") {
        return /^\p{L}+$/u.test(value) ? "" : "Use letters only.";
      }

      if (field.type === "email" && field.validity.typeMismatch) {
        return "Enter a valid email address.";
      }

      if (field.name === "phone" && !/^\+370 6\d{2} \d{5}$/.test(value)) {
        return "Enter 8 digits for a Lithuanian mobile number starting with 6.";
      }

      if (field.tagName === "SELECT") {
        const rating = Number(value);
        if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
          return "Choose a rating from 1 to 10.";
        }
      }

      return "";
    }

    function updateFieldValidation(field) {
      const error = getErrorMessage(field);
      const errorElement = document.getElementById(`${field.id}-error`);
      const shouldShowError = touchedFields.has(field);

      field.classList.toggle("is-invalid", shouldShowError && Boolean(error));
      field.setAttribute("aria-invalid", shouldShowError && error ? "true" : "false");
      errorElement.textContent = shouldShowError ? error : "";

      return !error;
    }

    function updateFormValidation() {
      const formIsValid = requiredFields
        .map(updateFieldValidation)
        .every(Boolean);
      submitButton.disabled = !formIsValid;
    }

    function formatPhoneNumber() {
      const rawValue = phoneField.value;
      let digits = rawValue.replace(/\D/g, "");

      if (rawValue.trim().startsWith("+370") && digits.startsWith("370")) {
        digits = digits.slice(3);
      } else if (digits.startsWith("00370") && digits.length > 8) {
        digits = digits.slice(5);
      } else if (digits.startsWith("370") && digits.length > 8) {
        digits = digits.slice(3);
      } else if (digits.startsWith("86") && digits.length === 9) {
        digits = digits.slice(1);
      }

      digits = digits.slice(0, 8);
      phoneField.value = digits
        ? `+370 ${digits.slice(0, 3)}${digits.length > 3 ? ` ${digits.slice(3)}` : ""}`
        : "";
    }

    function appendResultLine(container, label, value) {
      const line = document.createElement("p");
      const labelElement = document.createElement("strong");
      labelElement.textContent = `${label}: `;
      line.append(labelElement, document.createTextNode(value));
      container.append(line);
    }

    requiredFields.forEach((field) => {
      field.addEventListener("input", () => {
        touchedFields.add(field);
        if (field === phoneField) {
          formatPhoneNumber();
        }
        updateFormValidation();
      });

      field.addEventListener("change", () => {
        touchedFields.add(field);
        updateFormValidation();
      });

      field.addEventListener("blur", () => {
        touchedFields.add(field);
        updateFormValidation();
      });
    });

    phoneField.addEventListener("beforeinput", (event) => {
      if (event.inputType.startsWith("insert") && event.data && /\D/.test(event.data)) {
        event.preventDefault();
      }
    });

    clearButton.addEventListener("click", () => {
      form.reset();
      results.replaceChildren();
      touchedFields.clear();
      requiredFields.forEach((field) => {
        field.classList.remove("is-invalid");
        field.setAttribute("aria-invalid", "false");
        document.getElementById(`${field.id}-error`).textContent = "";
      });
      updateFormValidation();
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      requiredFields.forEach((field) => touchedFields.add(field));
      updateFormValidation();
      if (submitButton.disabled) {
        return;
      }

      const formData = new FormData(form);
      const formValues = Object.fromEntries(formData.entries());
      const ratings = [
        Number(formValues.technicalSkillsRating),
        Number(formValues.communicationRating),
        Number(formValues.overallRating)
      ];
      const averageRating = ratings.reduce((total, rating) => total + rating, 0) / ratings.length;
      const submission = {
        ...formValues,
        averageRating: Number(averageRating.toFixed(2))
      };

      console.log(submission);

      results.replaceChildren();
      appendResultLine(results, "First name", submission.firstName);
      appendResultLine(results, "Last name", submission.lastName);
      appendResultLine(results, "Email address", submission.email);
      appendResultLine(results, "Phone number", submission.phone);
      appendResultLine(results, "Address", submission.address);
      appendResultLine(results, "Technical skills rating", formValues.technicalSkillsRating);
      appendResultLine(results, "Communication rating", formValues.communicationRating);
      appendResultLine(results, "Overall profile rating", formValues.overallRating);
      appendResultLine(
        results,
        `${submission.firstName} ${submission.lastName}`,
        submission.averageRating.toFixed(2)
      );
    });

    updateFormValidation();
  }

  function initSkillProgress() {
    const section = document.querySelector("#skill-progress");
    if (!section) {
      return;
    }

    const skills = [
      {
        id: "react-development",
        name: "React Development",
        status: "Planned",
        xp: 40,
        description: "Build interactive interfaces with reusable components."
      },
      {
        id: "cloud-deployment",
        name: "Cloud Deployment",
        status: "Planned",
        xp: 40,
        description: "Deploy and maintain web applications in the cloud."
      },
      {
        id: "javascript",
        name: "JavaScript",
        status: "In Progress",
        xp: 30,
        description: "Strengthen modern JavaScript and browser API skills."
      },
      {
        id: "python-for-ai",
        name: "Python for AI",
        status: "In Progress",
        xp: 30,
        description: "Develop practical Python skills for AI systems."
      },
      {
        id: "adobe-aftereffects",
        name: "Adobe AfterEffects",
        status: "In Progress",
        xp: 40,
        description: "Develop motion graphics and visual effects skills."
      },
      {
        id: "html-css",
        name: "HTML & CSS",
        status: "Completed",
        xp: 60,
        description: "Create and style responsive web pages."
      },
      {
        id: "video-editing",
        name: "Video Editing",
        status: "Completed",
        xp: 60,
        description: "Edit and prepare short-form video content."
      },
      {
        id: "ui-ux-fundamentals",
        name: "UI/UX Fundamentals",
        status: "Completed",
        xp: 60,
        description: "Apply core usability and interface design principles."
      }
    ];
    const statuses = ["Planned", "In Progress", "Completed"];
    const storageKey = "lw10-skill-progress";
    const board = section.querySelector(".skill-board");
    const announcer = section.querySelector("#skill-board-announcer");
    const columns = new Map(
      Array.from(board.querySelectorAll(".skill-column"), (column) => [column.dataset.status, column])
    );
    let keyboardDrag = null;

    function restoreSkillStatuses() {
      try {
        const savedState = localStorage.getItem(storageKey);
        if (savedState === null) {
          return;
        }

        const parsedState = JSON.parse(savedState);
        const knownSkillIds = new Set(skills.map((skill) => skill.id));
        const restoredStatuses = new Map();
        const validState =
          parsedState?.version === 1 &&
          Array.isArray(parsedState.skills) &&
          parsedState.skills.length === skills.length &&
          parsedState.skills.every((savedSkill) => {
            if (
              !savedSkill ||
              !knownSkillIds.has(savedSkill.id) ||
              restoredStatuses.has(savedSkill.id) ||
              !statuses.includes(savedSkill.status)
            ) {
              return false;
            }

            restoredStatuses.set(savedSkill.id, savedSkill.status);
            return true;
          }) &&
          restoredStatuses.size === skills.length;

        if (!validState) {
          console.warn("Saved skill progress data is invalid; using the initial skill statuses.");
          return;
        }

        skills.forEach((skill) => {
          skill.status = restoredStatuses.get(skill.id);
        });
      } catch (error) {
        console.error("Could not restore skill progress from local storage.", error);
      }
    }

    function saveSkillStatuses() {
      const savedState = {
        version: 1,
        skills: skills.map(({ id, status }) => ({ id, status }))
      };

      try {
        localStorage.setItem(storageKey, JSON.stringify(savedState));
      } catch (error) {
        console.error("Could not save skill progress to local storage.", error);
      }
    }

    function renderSkillCards(focusSkillId = null) {
      const cardsByStatus = new Map(
        statuses.map((status) => [status, document.createDocumentFragment()])
      );

      skills.forEach((skill) => {
        const card = document.createElement("article");
        card.className = "skill-card";
        card.dataset.skillId = skill.id;
        card.draggable = true;
        card.tabIndex = 0;
        card.setAttribute(
          "aria-label",
          `${skill.name}, ${skill.xp} XP, ${skill.status}. Draggable skill card.`
        );

        const heading = document.createElement("div");
        heading.className = "skill-card-heading";

        const name = document.createElement("h4");
        name.textContent = skill.name;

        const statusBadge = document.createElement("span");
        statusBadge.className = "skill-status";
        statusBadge.textContent = skill.status;
        statusBadge.setAttribute("aria-hidden", "true");

        heading.append(name, statusBadge);

        const description = document.createElement("p");
        description.textContent = skill.description;

        const xp = document.createElement("span");
        xp.className = "skill-xp";
        xp.textContent = `${skill.xp} XP`;

        card.append(heading, description, xp);
        cardsByStatus.get(skill.status).append(card);
      });

      statuses.forEach((status) => {
        const column = columns.get(status);
        const columnHeading = column.querySelector(".skill-column-heading");
        column.replaceChildren(columnHeading, cardsByStatus.get(status));
        const count = skills.filter((skill) => skill.status === status).length;
        column.querySelector(".skill-column-heading > span").textContent =
          `${count} ${count === 1 ? "skill" : "skills"}`;
      });

      if (focusSkillId) {
        Array.from(board.querySelectorAll(".skill-card"))
          .find((card) => card.dataset.skillId === focusSkillId)
          ?.focus();
      }
    }

    function updateProgressOverview() {
      const totalXP = skills.reduce(
        (total, skill) => total + (skill.status === "Completed" ? skill.xp : 0),
        0
      );
      const levels = [
        { level: 1, minXP: 0, nextXP: 50, rank: "Beginner", range: "0-49 XP" },
        { level: 2, minXP: 50, nextXP: 150, rank: "Trainee", range: "50-149 XP" },
        { level: 3, minXP: 150, nextXP: 300, rank: "Specialist", range: "150-299 XP" },
        { level: 4, minXP: 300, nextXP: null, rank: "Professional", range: "300+ XP" }
      ];
      const currentLevel = levels.reduce(
        (current, level) => (totalXP >= level.minXP ? level : current),
        levels[0]
      );
      const nextLevel = levels.find((level) => level.level === currentLevel.level + 1);
      const isMaxLevel = !nextLevel;
      const percentage = isMaxLevel
        ? 100
        : Math.round(((totalXP - currentLevel.minXP) / (nextLevel.minXP - currentLevel.minXP)) * 100);

      section.querySelector("#total-xp").textContent = totalXP;
      section.querySelector("#current-level").textContent = `Level ${currentLevel.level}`;
      section.querySelector("#level-rank").textContent = currentLevel.rank;
      section.querySelector("#current-rank").textContent = currentLevel.rank;
      section.querySelector("#rank-range").textContent = currentLevel.range;

      const progressTitle = section.querySelector("#level-progress-title");
      const progressValue = section.querySelector("#level-progress-value");
      const progressTrack = section.querySelector("#level-progress-track");
      const progressFill = section.querySelector("#level-progress-fill");
      const progressDescription = section.querySelector("#level-progress-description");

      if (isMaxLevel) {
        progressTitle.textContent = "Maximum level reached";
        progressValue.textContent = "You've reached the maximum level.";
        progressTrack.setAttribute("aria-label", "Maximum level reached");
        progressDescription.textContent = "Progress bar is complete.";
      } else {
        progressTitle.textContent = `Progress to Level ${nextLevel.level}`;
        progressValue.textContent =
          `${totalXP - currentLevel.minXP} / ${nextLevel.minXP - currentLevel.minXP} XP to next level`;
        progressTrack.setAttribute(
          "aria-label",
          `Progress from Level ${currentLevel.level} to Level ${nextLevel.level}`
        );
        progressDescription.textContent =
          `${percentage}% of the way from ${currentLevel.rank} to ${nextLevel.rank}`;
      }

      progressTrack.setAttribute("aria-valuenow", percentage);
      progressFill.style.width = `${percentage}%`;
    }

    function updateSkillStatistics() {
      const completedSkills = skills.filter((skill) => skill.status === "Completed").length;
      const completionPercentage = Math.round((completedSkills / skills.length) * 100);

      section.querySelector("#total-skill-count").textContent = skills.length;
      section.querySelector("#completed-skill-count").textContent = completedSkills;
      section.querySelector("#completed-skill-percentage").textContent = `${completionPercentage}%`;
    }

    function announce(message) {
      announcer.textContent = message;
    }

    function clearDropTargets() {
      columns.forEach((column) => column.classList.remove("is-drop-target"));
    }

    function moveSkillToStatus(skillId, status) {
      const skill = skills.find((item) => item.id === skillId);
      if (!skill || !statuses.includes(status)) {
        return;
      }

      if (skill.status === status) {
        announce(`${skill.name} is already ${status}.`);
        return;
      }

      skill.status = status;
      saveSkillStatuses();
      renderSkillCards(skill.id);
      updateProgressOverview();
      updateSkillStatistics();
      announce(`${skill.name} moved to ${status}.`);
    }

    board.addEventListener("dragstart", (event) => {
      const card = event.target.closest(".skill-card");
      if (!card) {
        return;
      }

      event.dataTransfer.effectAllowed = "move";
      event.dataTransfer.setData("text/plain", card.dataset.skillId);
      card.classList.add("is-dragging");
    });

    board.addEventListener("dragover", (event) => {
      const column = event.target.closest(".skill-column");
      if (!column) {
        return;
      }

      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      clearDropTargets();
      column.classList.add("is-drop-target");
    });

    board.addEventListener("dragleave", (event) => {
      const column = event.target.closest(".skill-column");
      if (column && !column.contains(event.relatedTarget)) {
        column.classList.remove("is-drop-target");
      }
    });

    board.addEventListener("drop", (event) => {
      const column = event.target.closest(".skill-column");
      if (!column) {
        return;
      }

      event.preventDefault();
      clearDropTargets();
      moveSkillToStatus(event.dataTransfer.getData("text/plain"), column.dataset.status);
    });

    board.addEventListener("dragend", () => {
      clearDropTargets();
      board.querySelectorAll(".is-dragging").forEach((card) => card.classList.remove("is-dragging"));
    });

    board.addEventListener("keydown", (event) => {
      if (keyboardDrag) {
        if (event.key === "Escape" || event.key === "Tab") {
          const card = Array.from(board.querySelectorAll(".skill-card"))
            .find((item) => item.dataset.skillId === keyboardDrag.skillId);
          card?.classList.remove("is-keyboard-dragging");
          clearDropTargets();
          keyboardDrag = null;
          announce("Skill move cancelled.");
          return;
        }

        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          const currentIndex = statuses.indexOf(keyboardDrag.status);
          const direction = event.key === "ArrowRight" ? 1 : -1;
          const nextIndex = Math.max(0, Math.min(statuses.length - 1, currentIndex + direction));
          keyboardDrag.status = statuses[nextIndex];
          clearDropTargets();
          columns.get(keyboardDrag.status).classList.add("is-drop-target");
          announce(`Move ${keyboardDrag.skillName} to ${keyboardDrag.status}.`);
          return;
        }

        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          const { skillId, status } = keyboardDrag;
          board.querySelector(`[data-skill-id="${skillId}"]`)?.classList.remove("is-keyboard-dragging");
          keyboardDrag = null;
          clearDropTargets();
          moveSkillToStatus(skillId, status);
          return;
        }
      }

      const card = event.target.closest(".skill-card");
      if (
        card &&
        event.target === card &&
        (event.key === " " || event.key === "Enter")
      ) {
        event.preventDefault();
        const skill = skills.find((item) => item.id === card.dataset.skillId);
        if (!skill) {
          return;
        }

        keyboardDrag = {
          skillId: skill.id,
          skillName: skill.name,
          status: skill.status
        };
        card.classList.add("is-keyboard-dragging");
        columns.get(skill.status).classList.add("is-drop-target");
        announce(`Picked up ${skill.name}, currently ${skill.status}. Use the arrow keys to choose a column.`);
      }
    });

    restoreSkillStatuses();
    renderSkillCards();
    updateProgressOverview();
    updateSkillStatistics();
  }

  initContactForm();
  initSkillProgress();
})();
