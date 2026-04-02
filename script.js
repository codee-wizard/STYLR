/* ============================================================
   STYLR — Interactive Logic
   Cursor Maps, Tinder Swipe, Scroll Effects
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // 2. Remove Loading State
    document.body.classList.remove('loading');

    // 3. Custom Cursor
    initCustomCursor();

    // 4. Initialize Stylist Swipe Deck
    initSwipeDeck();

    // 5. Scroll Reveals
    initScrollReveals();
});

/* ============================================================
   CUSTOM CURSOR
   ============================================================ */
function initCustomCursor() {
    const dot = document.querySelector('.cursor-dot');
    const outline = document.querySelector('.cursor-outline');
    
    if(!dot || !outline) return;

    let mouseX = 0, mouseY = 0;
    let outlineX = 0, outlineY = 0;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Dot follows instantly
        dot.style.left = `${mouseX}px`;
        dot.style.top = `${mouseY}px`;
    });

    // Outline follows with lag
    function animateOutline() {
        let distX = mouseX - outlineX;
        let distY = mouseY - outlineY;
        
        outlineX = outlineX + (distX * 0.15);
        outlineY = outlineY + (distY * 0.15);
        
        outline.style.left = `${outlineX}px`;
        outline.style.top = `${outlineY}px`;
        
        requestAnimationFrame(animateOutline);
    }
    animateOutline();

    // Add magnetic hover class to body when hovering specific elements
    const hoverElements = document.querySelectorAll('.magnetic, .magnetic-link, .magnetic-molecule, button, a');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
        el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
    });

    // Atomic Parallax Motion
    const atoms = document.querySelectorAll('.stylist-mini-card, .tag-cluster, .floating-icon-atom, .atomic-element');
    window.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        atoms.forEach((atom, index) => {
            const speed = atom.dataset.speed || (index % 3 + 1) * 10;
            const xOffset = (x - 0.5) * speed;
            const yOffset = (y - 0.5) * speed;
            
            // Maintain original inline transform if present
            const currentTransform = atom.style.transform;
            if(currentTransform.includes('rotate')) {
                const rotation = currentTransform.match(/rotate\([^)]+\)/)[0];
                atom.style.transform = `translate(${xOffset}px, ${yOffset}px) ${rotation}`;
            } else {
                atom.style.transform = `translate(${xOffset}px, ${yOffset}px)`;
            }
        });
    });
}

/* ============================================================
   SCROLL REVEALS
   ============================================================ */
function initScrollReveals() {
    const reveals = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-revealed');
                observer.unobserve(entry.target); // Run once
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    reveals.forEach(el => observer.observe(el));
}

/* ============================================================
   SWIPE DECK (TINDER STYLE)
   ============================================================ */
const mockStylists = [
    {
        id: 1,
        name: "Elena R.",
        niche: "High-Fashion / Editorial",
        tags: ["Editorial", "Luxury", "Milano"],
        image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&q=80"
    },
    {
        id: 2,
        name: "Marcus K.",
        niche: "Streetwear / Avant-Garde",
        tags: ["Streetwear", "London", "Edgy"],
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80"
    },
    {
        id: 3,
        name: "Sarah J.",
        niche: "Vintage / Thrifted",
        tags: ["Vintage", "NYC", "Sustainable"],
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&q=80"
    },
    {
        id: 4,
        name: "David L.",
        niche: "Luxury Menswear",
        tags: ["Tailoring", "Paris", "Classic"],
        image: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=600&q=80"
    }
];

function initSwipeDeck() {
    const deck = document.getElementById('swipe-deck');
    const rejectBtn = document.getElementById('btn-reject');
    const acceptBtn = document.getElementById('btn-accept');
    const shortlistCount = document.getElementById('shortlist-count');
    const shortlistContainer = document.getElementById('shortlist-preview');
    const shortlistAvatars = document.getElementById('shortlist-avatars');
    
    if (!deck) return;

    let cards = [];
    let shortlist = [];

    // Reverse array so first item is on top of absolute stack
    const reversedStylists = [...mockStylists].reverse();

    // Build DOM
    reversedStylists.forEach((stylist, index) => {
        const card = document.createElement('div');
        card.className = 'swipe-card';
        card.style.backgroundImage = `url(${stylist.image})`;
        // Slight scale down for cards behind
        card.style.transform = `scale(${1 - (reversedStylists.length - 1 - index) * 0.05}) translateY(${(reversedStylists.length - 1 - index) * -10}px)`;
        card.style.zIndex = index;
        
        card.innerHTML = `
            <div class="swipe-stamp stamp-like">LIKE</div>
            <div class="swipe-stamp stamp-nope">PASS</div>
            <div class="card-info-content">
                <h3 class="stylist-name">${stylist.name}</h3>
                <p class="stylist-niche">${stylist.niche}</p>
                <div class="stylist-tags">
                    ${stylist.tags.map(t => `<span class="mini-tag">${t}</span>`).join('')}
                </div>
            </div>
        `;
        
        deck.appendChild(card);
        cards.push(card);
    });

    // Make Cards Interactive using Hammer.js
    cards.forEach((card, index) => {
        const hammer = new Hammer(card);
        
        // Prevent default pan-y to allow scrolling outside the card? Yes, standard tinder behavior
        hammer.get('pan').set({ direction: Hammer.DIRECTION_ALL, threshold: 2 });
        
        let isDragging = false;
        
        hammer.on('panstart', () => {
            card.style.transition = 'none';
            isDragging = true;
        });

        hammer.on('pan', (ev) => {
            if(!isDragging) return;
            
            // X distance determines rotation and stamp opacity
            const xMulti = ev.deltaX * 0.05;
            const rotate = xMulti;
            
            card.style.transform = `translateX(${ev.deltaX}px) translateY(${ev.deltaY}px) rotate(${rotate}deg)`;
            
            // Opacity of stamps
            const likeStamp = card.querySelector('.stamp-like');
            const nopeStamp = card.querySelector('.stamp-nope');
            
            if (ev.deltaX > 0) { // Right swipe
                likeStamp.style.opacity = Math.min(ev.deltaX / 100, 1);
                nopeStamp.style.opacity = 0;
            } else { // Left swipe
                nopeStamp.style.opacity = Math.min(Math.abs(ev.deltaX) / 100, 1);
                likeStamp.style.opacity = 0;
            }
        });

        hammer.on('panend', (ev) => {
            isDragging = false;
            card.style.transition = 'transform 0.4s ease-out';
            
            const likeStamp = card.querySelector('.stamp-like');
            const nopeStamp = card.querySelector('.stamp-nope');
            
            const threshold = 100; // pixels to trigger decision
            const velocity = Math.abs(ev.velocityX);
            
            if (ev.deltaX > threshold || (velocity > 0.5 && ev.deltaX > 0)) { // Accepted
                const flyOutX = Math.max(window.innerWidth, 1000); // Fly off screen
                card.style.transform = `translate(${flyOutX}px, ${ev.deltaY + ev.velocityY * 100}px) rotate(30deg)`;
                
                setTimeout(() => {
                    card.remove();
                    addToShortlist(reversedStylists[index]);
                }, 400);
                
                updateBackgroundCards(index);
                
            } else if (ev.deltaX < -threshold || (velocity > 0.5 && ev.deltaX < 0)) { // Rejected
                const flyOutX = Math.min(-window.innerWidth, -1000);
                card.style.transform = `translate(${flyOutX}px, ${ev.deltaY + ev.velocityY * 100}px) rotate(-30deg)`;
                
                setTimeout(() => {
                    card.remove();
                    checkEmpty();
                }, 400);
                
                updateBackgroundCards(index);
                
            } else { // Snap back
                card.style.transform = 'translate(0px, 0px) rotate(0deg)';
                likeStamp.style.opacity = 0;
                nopeStamp.style.opacity = 0;
            }
        });
    });

    // Update scale of cards remaining in stack
    function updateBackgroundCards(removedIndex) {
        cards.forEach((card, i) => {
            if (i > removedIndex) {
                 const newPos = cards.length - 1 - i;
                 // It moves exactly up one spot in the visual stack
                 card.style.transition = 'transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
                 card.style.transform = `scale(${1 - newPos * 0.05}) translateY(${newPos * -10}px)`;
            }
        });
    }

    // Button controls
    rejectBtn.addEventListener('click', () => triggerBtnSwipe('left'));
    acceptBtn.addEventListener('click', () => triggerBtnSwipe('right'));

    function triggerBtnSwipe(direction) {
        // Find top card in DOM within deck
        const remainingCards = deck.querySelectorAll('.swipe-card');
        if(remainingCards.length === 0) return;
        
        const topCard = remainingCards[remainingCards.length - 1];
        
        // Match index to the original reversed array (length of remaining determines index)
        const originalIndex = remainingCards.length - 1;
        
        topCard.style.transition = 'transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        
        if (direction === 'right') {
            topCard.style.transform = `translate(1000px, -100px) rotate(30deg)`;
            topCard.querySelector('.stamp-like').style.opacity = 1;
            setTimeout(() => {
                topCard.remove();
                addToShortlist(reversedStylists[originalIndex]);
            }, 600);
        } else {
            topCard.style.transform = `translate(-1000px, -100px) rotate(-30deg)`;
            topCard.querySelector('.stamp-nope').style.opacity = 1;
            setTimeout(() => {
                topCard.remove();
                checkEmpty();
            }, 600);
        }
        
        updateBackgroundCards(originalIndex);
    }
    
    function addToShortlist(stylist) {
        shortlist.push(stylist);
        shortlistContainer.classList.remove('hide');
        shortlistCount.textContent = shortlist.length;
        
        // Add avatar
        const img = document.createElement('img');
        img.src = stylist.image;
        img.alt = stylist.name;
        shortlistAvatars.appendChild(img);
        
        checkEmpty();
    }
    
    function checkEmpty() {
        if(deck.querySelectorAll('.swipe-card').length === 0) {
            deck.innerHTML = `
                <div style="height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding: 20px;">
                    <h3 style="color:var(--neon-yellow); margin-bottom:12px;">Out of profiles!</h3>
                    <p style="color:var(--text-muted); font-size:0.9rem;">Check back later for new stylists in your area.</p>
                </div>
            `;
            document.querySelector('.swipe-controls').style.display = 'none';
        }
    }
}
