(() => {
  "use strict";

  const API = "";
  const $ = (selector) => document.querySelector(selector);

  const registerForm = $("#register-form");
  const verifyForm = $("#verify-form");
  const successPanel = $("#success-panel");
  const messageBox = $("#form-message");
  const footer = $("#card-footer");
  const progress = $("#progress-fill");
  const title = $("#form-title");
  const subtitle = $("#form-subtitle");
  const stepLabel = $("#step-label");
  const emailLabel = $("#verify-email");

  let pendingEmail = "";

  $("#year").textContent = new Date().getFullYear();

  function showMessage(message, type = "error") {
    messageBox.textContent = message;
    messageBox.className = "form-message" + (type === "success" ? " success-message" : "");
  }

  function clearMessage() {
    messageBox.textContent = "";
    messageBox.className = "form-message";
  }

  function setBusy(button, busy, label) {
    button.disabled = busy;
    button.dataset.originalLabel ||= button.innerHTML;
    button.innerHTML = busy ? label : button.dataset.originalLabel;
  }

  async function apiRequest(path, method = "GET", payload = null) {
    const options = {
      method,
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(20000)
    };

    if (payload !== null) {
      options.headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(payload);
    }

    let response;
    try {
      response = await fetch(API + path, options);
    } catch (error) {
      if (error.name === "TimeoutError" || error.name === "AbortError") {
        throw new Error("The request took too long. Please try again.");
      }
      if (error instanceof TypeError) {
        throw new Error("Could not connect to DevPoler. Check your internet connection or try again later.");
      }
      throw error;
    }

    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error("DevPoler returned an unexpected response. Please try again later.");
    }

    if (!response.ok) {
      throw new Error(data?.error || data?.message || "Request failed. Please check your details and try again.");
    }

    return data;
  }

  function showVerify(email) {
    pendingEmail = email;
    emailLabel.textContent = email;
    registerForm.classList.add("hidden");
    verifyForm.classList.remove("hidden");
    successPanel.classList.add("hidden");
    title.textContent = "Verify your email";
    subtitle.textContent = "Enter the six-digit code we sent you.";
    stepLabel.innerHTML = 'EMAIL VERIFICATION <span>02 / 03</span>';
    progress.style.width = "66.66%";
    footer.classList.add("hidden");
    $("#otp").value = "";
    clearMessage();
    $("#otp").focus();
  }

  function showRegistration() {
    verifyForm.classList.add("hidden");
    successPanel.classList.add("hidden");
    registerForm.classList.remove("hidden");
    title.textContent = "Create your account";
    subtitle.textContent = "A few details and you’re in.";
    stepLabel.innerHTML = 'GET STARTED <span>01 / 03</span>';
    progress.style.width = "33.33%";
    footer.classList.remove("hidden");
    clearMessage();
  }

  function showSuccess() {
    registerForm.classList.add("hidden");
    verifyForm.classList.add("hidden");
    successPanel.classList.remove("hidden");
    title.textContent = "Welcome to DevPoler";
    subtitle.textContent = "Your developer journey starts here.";
    stepLabel.innerHTML = 'ACCOUNT READY <span>03 / 03</span>';
    progress.style.width = "100%";
    footer.classList.add("hidden");
    clearMessage();
  }

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const name = $("#name").value.trim();
    const username = $("#username").value.trim();
    const email = $("#email").value.trim();
    const password = $("#password").value;
    const confirmation = $("#confirm-password").value;

    if (!name || !username || !email || !password || !confirmation) {
      showMessage("Please complete all fields.");
      return;
    }
    if (password.length < 8 || password.length > 128) {
      showMessage("Password must be between 8 and 128 characters.");
      return;
    }
    if (password !== confirmation) {
      showMessage("Your passwords do not match.");
      $("#confirm-password").focus();
      return;
    }

    const button = $("#register-button");
    setBusy(button, true, "Creating account…");

    try {
      await apiRequest("/api/register", "POST", { name, username, email, password });
      pendingEmail = email;
      $("#password").value = "";
      $("#confirm-password").value = "";
      showVerify(email);
      showMessage("Account created. Check your inbox for the six-digit verification code.", "success");
    } catch (error) {
      showMessage(error.message);
    } finally {
      setBusy(button, false);
    }
  });

  verifyForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMessage();

    const email = pendingEmail || $("#email").value.trim();
    const otp = $("#otp").value.trim();

    if (!email) {
      showMessage("Enter the email address used to create your account.");
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      showMessage("Enter the six-digit code from your email.");
      $("#otp").focus();
      return;
    }

    const button = $("#verify-button");
    setBusy(button, true, "Verifying…");

    try {
      await apiRequest("/api/verify", "POST", { email, otp });
      showSuccess();
    } catch (error) {
      showMessage(error.message);
    } finally {
      setBusy(button, false);
    }
  });

  $("#resend-button").addEventListener("click", async () => {
    clearMessage();
    const email = pendingEmail || $("#email").value.trim();
    if (!email) {
      showMessage("Enter your registered email address first.");
      return;
    }

    const button = $("#resend-button");
    button.disabled = true;
    button.textContent = "Sending…";
    try {
      const result = await apiRequest("/api/resend-otp", "POST", { email });
      showMessage(result?.message || "A new verification code has been requested.", "success");
    } catch (error) {
      showMessage(error.message);
    } finally {
      button.disabled = false;
      button.innerHTML = "Didn't receive a code? <b>Resend</b>";
    }
  });

  $("#back-register").addEventListener("click", () => {
    showRegistration();
  });

  $("#show-verify").addEventListener("click", () => {
    const email = $("#email").value.trim();
    if (!email) {
      showMessage("Enter the email address you registered with, then choose Verify your email.");
      $("#email").focus();
      return;
    }
    showVerify(email);
  });

  document.querySelectorAll("[data-copy]").forEach((button) => {
    button.addEventListener("click", async () => {
      const value = button.dataset.copy;
      try {
        await navigator.clipboard.writeText(value);
        button.textContent = "Copied";
        window.setTimeout(() => { button.textContent = "Copy"; }, 1500);
      } catch {
        showMessage("Clipboard access is unavailable. Select and copy the command manually.");
      }
    });
  });

  $("#username").addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/\s/g, "");
  });

  const otpInput = $("#otp");
  const otpSlots = document.querySelectorAll(".otp-slots span");

  function renderOtpSlots() {
    const digits = otpInput.value;
    otpSlots.forEach((slot, index) => {
      slot.textContent = digits[index] || "";
    });
  }

  otpInput.addEventListener("input", (event) => {
    event.target.value = event.target.value.replace(/\D/g, "").slice(0, 6);
    renderOtpSlots();
  });

  otpInput.addEventListener("focus", renderOtpSlots);
})();