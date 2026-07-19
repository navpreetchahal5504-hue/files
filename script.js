/* =============================================================
   THE PIZZA MAKER — SCRIPT
   1. Inserts student name/ID dynamically.
   2. Defines a Pizza class that builds an order description.
   3. Validates the order form and, on success, instantiates a
      Pizza object and renders its description to the page.
   ============================================================= */

// ---- EDIT THESE TWO LINES WITH YOUR OWN INFO ----
const STUDENT_NAME = "Your Name Here";
const STUDENT_ID = "000000000";
// --------------------------------------------------

/**
 * Pizza
 * Represents a single pizza order, built from the values captured
 * from the order form.
 */
class Pizza {
  constructor({
    customerName,
    customerPhone,
    size,
    crust,
    sauce,
    cheeseAmount,
    toppings,
    quantity,
    fulfillment,
    instructions,
  }) {
    this.customerName = customerName;
    this.customerPhone = customerPhone;
    this.size = size;
    this.crust = crust;
    this.sauce = sauce;
    this.cheeseAmount = cheeseAmount;
    this.toppings = toppings; // array of strings
    this.quantity = quantity;
    this.fulfillment = fulfillment;
    this.instructions = instructions;
  }

  /**
   * Calculates a rough price estimate so the receipt feels real.
   * Base price scales with size; each topping adds a small amount.
   */
  #estimatePrice() {
    const basePrices = {
      'Small (10")': 9,
      'Medium (12")': 12,
      'Large (14")': 15,
      'Extra Large (16")': 18,
    };
    const base = basePrices[this.size] ?? 12;
    const toppingCost = this.toppings.length * 1.25;
    const subtotal = (base + toppingCost) * this.quantity;
    return subtotal.toFixed(2);
  }

  /**
   * Builds and returns a full, human-readable description of the
   * pizza order. This is the single method the page calls to
   * display the order back to the customer.
   */
  getOrderDescription() {
    const toppingsList =
      this.toppings.length > 0 ? this.toppings.join(", ") : "No extra toppings";

    const lines = [
      `Customer: ${this.customerName}`,
      `Phone: ${this.customerPhone}`,
      `Fulfillment: ${this.fulfillment}`,
      "",
      `Quantity: ${this.quantity} x ${this.size} pizza`,
      `Crust: ${this.crust}`,
      `Sauce: ${this.sauce}`,
      `Cheese: ${this.cheeseAmount}`,
      `Toppings: ${toppingsList}`,
    ];

    if (this.instructions && this.instructions.trim().length > 0) {
      lines.push(`Notes: ${this.instructions.trim()}`);
    }

    lines.push("", `Estimated total: $${this.#estimatePrice()}`);
    lines.push("", "Thanks for your order — fresh from the oven soon!");

    return lines.join("\n");
  }
}

// ============================================================
// DOM logic — runs once the document has been parsed (script
// is loaded with `defer`, so DOMContentLoaded isn't strictly
// required, but it's kept for clarity and safety).
// ============================================================
document.addEventListener("DOMContentLoaded", () => {
  // 1. Insert student name/ID dynamically via a <p> tag.
  const studentInfoEl = document.getElementById("student-info");
  studentInfoEl.textContent = `${STUDENT_NAME} · Student ID: ${STUDENT_ID}`;

  const form = document.getElementById("pizza-form");
  const receiptEmpty = document.getElementById("receipt-empty");
  const receiptContent = document.getElementById("receipt-content");
  const receiptText = document.getElementById("receipt-text");

  form.addEventListener("submit", handleSubmit);

  /**
   * Handles form submission: validates all fields, and only if
   * every validation passes does it build a Pizza object and
   * render its description.
   */
  function handleSubmit(event) {
    event.preventDefault();

    clearErrors();
    const isValid = validateForm();

    if (!isValid) {
      return; // Stop here — do not build/display an order.
    }

    // Capture values from the form now that we know they're valid.
    const orderData = {
      customerName: form.customerName.value.trim(),
      customerPhone: form.customerPhone.value.trim(),
      size: form.size.value,
      crust: form.crust.value,
      sauce: form.sauce.value,
      cheeseAmount: form.cheeseAmount.value,
      toppings: getCheckedToppings(),
      quantity: Number(form.quantity.value),
      fulfillment: form.fulfillment.value,
      instructions: form.instructions.value,
    };

    // Instantiate the Pizza object from captured, validated values.
    const order = new Pizza(orderData);

    // Display the order using the object's own method — never the
    // raw form values directly.
    receiptEmpty.hidden = true;
    receiptContent.hidden = false;
    receiptText.textContent = order.getOrderDescription();

    form.reset();
  }

  /** Returns an array of the currently checked topping values. */
  function getCheckedToppings() {
    const checked = form.querySelectorAll('input[name="toppings"]:checked');
    return Array.from(checked).map((box) => box.value);
  }

  /** Clears any previously displayed validation error messages. */
  function clearErrors() {
    document.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
  }

  /**
   * Runs all validation checks for the form.
   * Returns true only if every check passes.
   */
  function validateForm() {
    let valid = true;

    valid = validateRequiredText("customer-name", "err-customer-name", "Please enter your name.") && valid;
    valid = validatePhone() && valid;
    valid = validateRequiredSelect("size", "err-size", "Please choose a size.") && valid;
    valid = validateRequiredSelect("crust", "err-crust", "Please choose a crust.") && valid;
    valid = validateRequiredSelect("sauce", "err-sauce", "Please choose a sauce.") && valid;
    valid = validateRequiredSelect("cheese-amount", "err-cheese-amount", "Please choose a cheese amount.") && valid;
    valid = validateToppings() && valid;
    valid = validateQuantity() && valid;

    return valid;
  }

  function validateRequiredText(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    if (input.value.trim() === "") {
      showError(errorId, message);
      return false;
    }
    return true;
  }

  function validateRequiredSelect(selectId, errorId, message) {
    const select = document.getElementById(selectId);
    if (select.value === "") {
      showError(errorId, message);
      return false;
    }
    return true;
  }

  function validatePhone() {
    const phoneInput = document.getElementById("customer-phone");
    // Accepts digits, spaces, dashes, parentheses, optional leading +
    const phonePattern = /^[+]?[\d\s()-]{7,15}$/;
    const value = phoneInput.value.trim();

    if (value === "") {
      showError("err-customer-phone", "Please enter a phone number.");
      return false;
    }
    if (!phonePattern.test(value)) {
      showError("err-customer-phone", "Please enter a valid phone number.");
      return false;
    }
    return true;
  }

  function validateToppings() {
    const checked = getCheckedToppings();
    if (checked.length > 5) {
      showError("err-toppings", "Please choose no more than 5 toppings.");
      return false;
    }
    return true;
  }

  function validateQuantity() {
    const quantityInput = document.getElementById("quantity");
    const value = Number(quantityInput.value);

    if (!Number.isInteger(value) || value < 1 || value > 10) {
      showError("err-quantity", "Quantity must be a whole number between 1 and 10.");
      return false;
    }
    return true;
  }

  function showError(errorId, message) {
    const el = document.getElementById(errorId);
    if (el) el.textContent = message;
  }
});
