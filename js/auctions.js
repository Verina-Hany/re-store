let auctions = [];

function loadAuctions() {
  const grid = document.getElementById('auctions-grid');
  if (grid) {
    grid.innerHTML = `
      <div class="empty-auctions">
        <i class="fa-solid fa-spinner fa-spin"></i>
        <p>Loading auctions...</p>
      </div>`;
  }

  return fetch('get_auctions.php')
    .then(res => res.json())
    .then(response => {
      if (!response.success) {
        if (grid) {
          grid.innerHTML = `
            <div class="empty-auctions">
              <i class="fa-solid fa-circle-exclamation"></i>
              <p>${response.error || 'Failed to load auctions.'}</p>
            </div>`;
        }
        return;
      }

      auctions = response.data || [];
      renderAuctions();
    })
    .catch(err => {
      console.error(err);
      if (grid) {
        grid.innerHTML = `
          <div class="empty-auctions">
            <i class="fa-solid fa-circle-exclamation"></i>
            <p>Could not connect to server.</p>
          </div>`;
      }
    });
}

// ─── Toast Notifications ─────────────────────────────────────────────────────
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  const icons = {
    success: 'fa-circle-check',
    error:   'fa-circle-xmark',
    info:    'fa-circle-info',
    warning: 'fa-triangle-exclamation'
  };
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.4s ease forwards';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

// ─── Countdown Formatter ──────────────────────────────────────────────────────
function formatCountdown(endsAt) {
  const diff = new Date(endsAt) - new Date();
  if (diff <= 0) return { text: 'Ended', urgent: false, ended: true };

  const totalSecs = Math.floor(diff / 1000);
  const h = Math.floor(totalSecs / 3600);
  const m = Math.floor((totalSecs % 3600) / 60);
  const s = totalSecs % 60;

  const pad = (n) => String(n).padStart(2, '0');
  const text = h > 0 ? `${h}h ${pad(m)}m ${pad(s)}s` : `${pad(m)}m ${pad(s)}s`;
  return { text, urgent: diff < 3600000, ended: false }; // urgent if < 1 hour
}

// ─── Build last 3 bids HTML ───────────────────────────────────────────────────
function buildBidHistory(bids) {
  if (!bids || bids.length === 0) return '<span>No bids placed yet</span>';
  return bids.slice(-3).reverse().map(b =>
    `<span>🔺 <strong>${b.user}</strong> bid ${parseFloat(b.amount).toLocaleString('en-EG')} EGP</span>`
  ).join('');
}

// ─── Render All Auctions ──────────────────────────────────────────────────────
function renderAuctions() {
  const grid = document.getElementById('auctions-grid');
  if (!grid) return;

  if (auctions.length === 0) {
    grid.innerHTML = `
      <div class="empty-auctions">
        <i class="fa-solid fa-gavel"></i>
        <p>No auctions are live right now. Check back soon!</p>
      </div>`;
    return;
  }

  grid.innerHTML = auctions.map(a => {
    const { text: countdownText, urgent, ended } = formatCountdown(a.endsAt);
    const isEnded = ended || a.status === 'ended';
    const isWinner = isEnded && a.winner === CURRENT_USER;

    return `
    <div class="auction-card ${isEnded ? 'ended-card' : ''}" id="card-${a.id}" data-id="${a.id}">
      <div class="auction-img">
        <img src="${a.image}" alt="${a.name}" />
        <span class="time-badge ${urgent && !isEnded ? 'urgent' : ''} ${isEnded ? 'ended' : ''}" id="timer-${a.id}">
          <i class="fa-regular fa-clock"></i>
          <span class="countdown">${isEnded ? '🔒 Ended' : countdownText}</span>
        </span>
      </div>
      <div class="auction-info">
        <span class="part-condition">${a.condition}</span>
        <h3 class="part-name">${a.name}</h3>
        <p class="part-desc">${a.description}</p>

        <div class="bid-status">
          <div class="price-box">
            <span class="label">Current Bid</span>
            <span class="current-price" id="price-${a.id}">${parseFloat(a.currentBid).toLocaleString('en-EG')} EGP</span>
          </div>
          <div class="bids-count">
            <span class="label">Total Bids</span>
            <span class="count-num" id="count-${a.id}">${a.bidsCount} bid${a.bidsCount !== 1 ? 's' : ''}</span>
          </div>
        </div>

        <div class="bid-history" id="history-${a.id}">
          ${buildBidHistory(Array.isArray(a.bids) ? a.bids : (typeof a.bids === 'string' ? JSON.parse(a.bids) : []))}
        </div>

        ${isEnded
          ? isWinner
            ? `<div class="winner-badge"><i class="fa-solid fa-trophy"></i> You Won!</div>
               <button class="m-btn btn claim-btn" style="width:100%; margin-top:12px;" onclick="claimWin(${a.id})">
                 <i class="fa-solid fa-gift"></i> Claim Your Prize
               </button>`
            : `<p style="color:#ef4444; font-weight:700; margin-top:12px; font-size:0.95rem;">
                ${a.winner ? `🏆 Won by ${a.winner}` : 'Auction closed with no bids.'}
               </p>
               <button class="m-btn btn" style="width:100%; margin-top:8px; opacity:0.5; cursor:not-allowed;" disabled>
                 Auction Closed
               </button>`
          : `<button class="m-btn btn open-bid-modal" style="width:100%; margin-top:15px;" onclick="openBidModal(${a.id})">
               <i class="fa-solid fa-gavel"></i> Place Bid
             </button>`
        }
      </div>
    </div>`;
  }).join('');
}

// ─── Open Bid Modal ───────────────────────────────────────────────────────────
let activeAuctionId = null;

function openBidModal(auctionId) {
  const auction = auctions.find(a => Number(a.id) === Number(auctionId));
  if (!auction || auction.status === 'ended') return;

  if (new Date(auction.endsAt) <= new Date()) {
    showToast('This auction has already ended.', 'warning');
    return;
  }

  activeAuctionId = auctionId;
  // الحد الأدنى للمزايدة زاد بـ 5 جنيه
  const minBid = parseFloat(auction.currentBid) + 5;

  document.getElementById('modal-part-name').textContent = auction.name;
  document.getElementById('modal-current-bid').textContent = `${parseFloat(auction.currentBid).toLocaleString('en-EG')} EGP`;
  document.getElementById('min-bid-val').textContent = `${minBid.toLocaleString('en-EG')} EGP`;

  const input = document.getElementById('bid-amount');
  input.value = minBid.toFixed(2);
  input.min = minBid;

  document.getElementById('bidModal').classList.add('open');
}

function closeBidModal() {
  document.getElementById('bidModal').classList.remove('open');
  activeAuctionId = null;
}

// ─── Confirm Bid ──────────────────────────────────────────────────────────────
document.getElementById('confirm-bid-btn').addEventListener('click', () => {
  if (!activeAuctionId) return;

  const idx = auctions.findIndex(a => a.id === activeAuctionId);
  if (idx === -1) return;

  const auction = auctions[idx];
  const input = document.getElementById('bid-amount');
  const userBid = parseFloat(input.value);
  const minBid = parseFloat(auction.currentBid) + 5;

  if (isNaN(userBid) || userBid < minBid) {
    showToast(`Bid must be at least ${minBid.toLocaleString('en-EG')} EGP`, 'error');
    return;
  }

  if (new Date(auction.endsAt) <= new Date()) {
    showToast('This auction ended while you were bidding!', 'warning');
    closeBidModal();
    return;
  }

  // إرسال البيانات للـ Backend عبر الـ Fetch API
  fetch('place_bid.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `part_id=${auction.id}&bid_amount=${userBid}`
  })
  .then(res => res.json())
  .then(data => {
    if (!data.success) {
      showToast(data.message, 'error');
      return;
    }

    // تحديث البيانات محلياً بعد نجاح الحفظ في قاعدة البيانات
    const bidEntry = {
      user: CURRENT_USER,
      amount: userBid,
      time: new Date().toISOString()
    };
    auctions[idx].bids.push(bidEntry);
    auctions[idx].currentBid = userBid;
    auctions[idx].bidsCount += 1;

    // تحديث الـ DOM
    document.getElementById(`price-${activeAuctionId}`).textContent = `${userBid.toLocaleString('en-EG')} EGP`;
    document.getElementById(`count-${activeAuctionId}`).textContent = `${auctions[idx].bidsCount} bid${auctions[idx].bidsCount !== 1 ? 's' : ''}`;
    document.getElementById(`history-${activeAuctionId}`).innerHTML = buildBidHistory(auctions[idx].bids);

    showToast(`✅ Your bid of ${userBid.toLocaleString('en-EG')} EGP was placed!`, 'success');
    closeBidModal();
  })
  .catch(err => {
    console.error(err);
    showToast('Something went wrong connecting to the server.', 'error');
  });
});

// ─── Close Modal Events ───────────────────────────────────────────────────────
document.getElementById('close-modal-btn').addEventListener('click', closeBidModal);
document.getElementById('bidModal').addEventListener('click', (e) => {
  if (e.target === document.getElementById('bidModal')) closeBidModal();
});

// ─── Live Countdown Ticks ─────────────────────────────────────────────────────
function tickCountdowns() {
  let needsReRender = false;

  auctions.forEach(auction => {
    if (auction.status === 'ended') return;

    const badge = document.getElementById(`timer-${auction.id}`);
    if (!badge) return;

    const { text, urgent, ended } = formatCountdown(auction.endsAt);

    if (ended) {
      const idx = auctions.findIndex(a => a.id === auction.id);
      if (idx !== -1 && auctions[idx].status !== 'ended') {
        auctions[idx].status = 'ended';

        const bids = auctions[idx].bids;
        if (bids.length > 0) {
          const sorted = [...bids].sort((a, b) => b.amount - a.amount);
          auctions[idx].winner = sorted[0].user;

          if (sorted[0].user === CURRENT_USER) {
            fireConfetti();
            showToast(`🏆 Congratulations! You won the auction for "${auctions[idx].name}"!`, 'success');
          } else {
            showToast(`Auction for "${auctions[idx].name}" ended. Winner: ${sorted[0].user}`, 'info');
          }
        } else {
          auctions[idx].winner = null;
        }
        needsReRender = true;
      }
    } else {
      const span = badge.querySelector('.countdown');
      if (span) span.textContent = text;
      badge.classList.toggle('urgent', urgent);
    }
  });

  if (needsReRender) {
    renderAuctions();
  }
}

// ─── Confetti Animation ───────────────────────────────────────────────────────
function fireConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = Array.from({ length: 120 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height - canvas.height,
    w: Math.random() * 10 + 6,
    h: Math.random() * 6 + 4,
    color: ['#4f46e5','#10b981','#f59e0b','#ef4444','#ec4899','#06b6d4'][Math.floor(Math.random()*6)],
    speed: Math.random() * 4 + 2,
    angle: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 0.2
  }));

  let frame = 0;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.y += p.speed;
      p.angle += p.spin;
      if (p.y > canvas.height) { p.y = -20; p.x = Math.random() * canvas.width; }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w/2, -p.h/2, p.w, p.h);
      ctx.restore();
    });
    frame++;
    if (frame < 200) requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  draw();
}

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  loadAuctions().then(() => {
    setInterval(tickCountdowns, 1000);
  });
});