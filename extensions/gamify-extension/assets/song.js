const raw = document.getElementById("app-config")?.textContent;
const config = raw ? JSON.parse(raw) : {};

console.log(config);

const productImage = config.product.media[0]?.src || "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExZjFlY2FmNjExa24yMHcxazNwaGozcHBmeml1c2lscm5xYTZ0M2NtbCZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/1yMPysZFNUHBMNQR4V/giphy.gif"


// { id: 'plane', symbol: '✈️', label: 'Airplane' },
// { id: 'rocket', symbol: '🚀', label: 'Rocket' },
// { id: 'globe', symbol: '🌍', label: 'Globe' },
// { id: 'diamond', symbol: '💎', label: 'Diamond' },

const emojiData = {
    plane: "✈️",
    rocket: "🚀",
    globe: "🌍",
    diamond: "💎",
}


document.addEventListener('DOMContentLoaded', function () {
    const emoji = emojiData[config.selectedEmoji] || "✈️";
    // Load sound (from metafield or fallback)
    const sound = config.song;
    const audio = new Audio(sound || 'https://www.soundjay.com/buttons/button-17.mp3');
    console.log(sound);
    // Listen for Add to Cart clicks
    document.body.addEventListener('click', function (e) {
        console.log(config);

        const target = e.target;

        if (target.matches('form[action*="/cart/add"] [type="submit"], button[name="add"], .add-to-cart')) {
            // Play audio
            audio.play().catch(err => console.warn("Audio play interrupted:", err));

            // Run animation
            createAirplaneDelivery(target);
        }
    });

    function createAirplaneDelivery(buttonEl) {
        console.log(buttonEl);
        if (!buttonEl) return;

        const buttonRect = buttonEl.getBoundingClientRect();
        const cartButton = document.querySelector('[data-cart-icon]') || document.querySelector('.icon-cart');
        console.log("cartButton", cartButton);

        if (!cartButton) return;

        const cartRect = cartButton.getBoundingClientRect();

        // Container
        const airplaneContainer = document.createElement("div");
        airplaneContainer.style.cssText = `
            position: fixed;
            width: 60px;
            height: 60px;
            left: ${buttonRect.left + buttonRect.width / 2 - 30}px;
            top: ${buttonRect.top + buttonRect.height / 2 - 30}px;
            z-index: 10000;
            pointer-events: none;
            transition: all 1.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
         `;

        // Airplane

        const airplane = document.createElement("div");
        airplane.innerHTML = emoji;
        airplane.style.cssText = `
          position: absolute;
          font-size: 32px;
          filter: drop-shadow(0 2px 8px rgba(0,0,0,0.3));
          animation: airplaneBob 0.5s ease-in-out infinite alternate;
          z-index: 10002;
        `;


        //         const airplane = document.createElement("img");
        //         // airplane.src = "data:image/jpeg;base64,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"; // ✈️ image
        //         airplane.src = "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExZndjbmE2aG8wbzU1c25xNmQzd3AyZ3J0aWRhNXJqaGJzcXJ6bzNkZCZlcD12MV9naWZzX3NlYXJjaCZjdD1n/qp61kl8rdZwuQ/giphy.gif";
        //         airplane.style.cssText = `
        //   position: absolute;
        //   width: 40px;
        //   height: 40px;
        //   filter: drop-shadow(0 2px 8px rgba(0,0,0,0.3));
        //   animation: airplaneBob 0.5s ease-in-out infinite alternate;
        //   z-index: 10002;
        //   border-radius:50%;
        // `;


        const cargo = document.createElement("div");
        cargo.innerHTML = "<span></span>";
        cargo.style.cssText = `
            position: absolute;
            width: 40px;
            height: 40px;
            left: -20px;
            top: 25px;
            background-image: url('${productImage}');
            background-size: cover;
            background-position: center;
            background-origin: content-box; 
            border-radius: 8px;
            z-index: 10001;
            filter: drop-shadow(0 2px 6px rgba(0,0,0,0.2));
            animation: cargoBob 0.6s ease-in-out infinite alternate;
        `;

        airplaneContainer.appendChild(airplane);
        airplaneContainer.appendChild(cargo);
        document.body.appendChild(airplaneContainer);

        const endX = cartRect.left + cartRect.width / 2 - 30;
        const endY = cartRect.top + cartRect.height / 2 - 30;

        // Animate towards cart
        requestAnimationFrame(() => {
            airplaneContainer.style.left = `${endX}px`;
            airplaneContainer.style.top = `${endY}px`;
            airplaneContainer.style.transform = "scale(1.8)";
        });

        // Celebration at cart
        setTimeout(() => {
            cartButton.classList.add("cart-delivery-shake");
            createDeliveryExplosion(cartRect);

            setTimeout(() => {
                if (document.body.contains(airplaneContainer)) {
                    document.body.removeChild(airplaneContainer);
                }
                cartButton.classList.remove("cart-delivery-shake");
            }, 1000);
        }, 1800);
    }


    function createDeliveryExplosion(cartRect) {
        const emojis = ["📦", "🎁", "✨", "🎉", "⭐", "🚀"];

        for (let i = 0; i < 8; i++) {
            const particle = document.createElement("div");
            particle.innerHTML = emojis[Math.floor(Math.random() * emojis.length)];
            const angle = (i / 8) * Math.PI * 2;
            const distance = 60 + Math.random() * 40;
            const targetX = Math.cos(angle) * distance;
            const targetY = Math.sin(angle) * distance;

            particle.style.cssText = `
        position: fixed;
        left: ${cartRect.left + cartRect.width / 2}px;
        top: ${cartRect.top + cartRect.height / 2}px;
        font-size: 18px;
        transition: all 0.8s ease-out;
        transform: scale(0);
      `;

            document.body.appendChild(particle);

            requestAnimationFrame(() => {
                particle.style.transform = `translate(\${targetX}px, \${targetY}px) scale(1.5)`;
                particle.style.opacity = "0";
            });

            setTimeout(() => {
                if (document.body.contains(particle)) {
                    document.body.removeChild(particle);
                }
            }, 800);
        }
    }

    // Small CSS for shake effect
    const style = document.createElement('style');
    style.textContent = `
    @keyframes airplaneBob { from { transform: translateY(0px); } to { transform: translateY(-6px); } }
    .cart-delivery-shake { animation: shake 0.5s; }
    @keyframes shake {
      0% { transform: translateX(0); }
      25% { transform: translateX(-5px); }
      50% { transform: translateX(5px); }
      75% { transform: translateX(-5px); }
      100% { transform: translateX(0); }
    }
  `;
    document.head.appendChild(style);
});
