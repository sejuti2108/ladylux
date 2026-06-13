document.addEventListener("DOMContentLoaded", function () {

  // Hamburger Menu
  const bar = document.getElementById('bar');
  const close = document.getElementById('close');
  const nav = document.getElementById('nav-links');

  if (bar) bar.addEventListener('click', () => nav.classList.add('active'));
  if (close) close.addEventListener('click', () => nav.classList.remove('active'));

  function handleCategoryMenu() {
    const category = document.getElementById('category');
    const navLinks = document.getElementById('nav-links');

    if (window.innerWidth <= 799) {
        // Move category inside nav-links on mobile
        navLinks.appendChild(category);
        category.style.flexDirection = 'column';
        category.style.alignItems = 'flex-start';
        category.style.backgroundColor = 'transparent';
        category.style.height = 'auto';
        category.style.padding = '10px';
        category.style.borderTop = '1px solid #ccc';
        category.style.width = '100%';
    } else {
        // Move category back to header on desktop
        document.querySelector('.header').appendChild(category);
        category.removeAttribute('style');
    }
}
// Same pattern as your nav-links active detection
const categoryLinks = document.querySelectorAll('#category a');

categoryLinks.forEach(link => {
    if (window.location.href.includes(link.getAttribute('href'))) {
        categoryLinks.forEach(l => l.classList.remove('click')); // remove from others
        link.classList.add('click'); // add to matching one
    }
});
// Run on load and on resize
handleCategoryMenu();
window.addEventListener('resize', handleCategoryMenu);
  // Women typing + erasing
  const word = "Women...";
  let i = 0;
  let deleting = false;
  const speed = 150;
  const textEl = document.getElementById("womenText");

  function typeLoop() {
    if (!deleting && i <= word.length) {
      textEl.textContent = word.substring(0, i++);
    } else if (deleting && i >= 0) {
      textEl.textContent = word.substring(0, i--);
    }

    if (i === word.length) setTimeout(() => deleting = true, 700);
    if (i === 0) deleting = false;

    setTimeout(typeLoop, speed);
  }

  if (textEl) typeLoop();


  

  // Detect product ID from URL
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("id");
  if (!productId || !productData[productId]) return;

  const product = productData[productId];

  // Populate single product details
  const nameEl = document.querySelector(".single-pro-details h4");
  const priceEl = document.querySelector(".single-pro-details h3");
  const descEl = document.querySelector(".single-pro-details span");
  const mainImg = document.getElementById("main-image");
  if (nameEl) nameEl.innerText = product.name;
  if (priceEl) priceEl.innerText = product.price;
  if (descEl) descEl.innerText = product.desc;
  if (mainImg) mainImg.src = product.images[0];

  // Size selector
  const sizeContainer = document.getElementById("sizeContainer");
  const sizeSelect = document.getElementById("sizeSelect");
  if (sizeContainer && sizeSelect) {
    if (product.sizes) {
      sizeContainer.style.display = "block";
      sizeSelect.innerHTML = "<option>Select Size</option>";
      product.sizes.forEach(size => {
        const option = document.createElement("option");
        option.textContent = size;
        sizeSelect.appendChild(option);
      });
    } else {
      sizeContainer.style.display = "none";
    }
  }

  // Dynamic small images
  const smallImgContainer = document.getElementById("smallImagesContainer");
  if (smallImgContainer) {
    smallImgContainer.innerHTML = ""; // clear old images
    product.images.forEach(src => {
      const img = document.createElement("img");
      img.src = src;
      img.className = "small-img1";
      smallImgContainer.appendChild(img);
      img.addEventListener("click", () => {
        mainImg.src = src;
      });
    });
  }

  // Search functionality
  const searchInput = document.getElementById("searchInput");
  const searchBtn = document.querySelector("#search-products button");
  const productsList = document.querySelectorAll(".product");

  if (searchInput) {
    function searchProducts() {
      let searchValue = searchInput.value.toLowerCase();
      productsList.forEach(product => {
        let productName = product.querySelector("h5").textContent.toLowerCase();
        product.style.display = productName.includes(searchValue) || searchValue === "" ? "" : "none";
      });
    }

    searchInput.addEventListener("keyup", searchProducts);
    if (searchBtn) searchBtn.addEventListener("click", searchProducts);



    
    searchInput.addEventListener("keypress", e => {
      if (e.key === "Enter") searchProducts();
    });
  }

});

