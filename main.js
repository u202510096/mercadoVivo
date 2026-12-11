document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     1. NAVEGACIÓN GLOBAL SUPERIOR (CAMBIO ENTRE LOS 3 SEGMENTOS)
     ======================================================================== */
  const segButtons = document.querySelectorAll('.seg-btn');
  const segmentViews = document.querySelectorAll('.segment-view');

  segButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');

      segButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      segmentViews.forEach((view) => {
        view.classList.toggle('active', view.id === targetId);
      });

      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  /* ========================================================================
     UTILIDAD DE MODAL COMPARTIDO
     ======================================================================== */
  const modal = document.getElementById('app-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const btnCloseModal = document.getElementById('btn-close-modal');

  function openModal(title, htmlContent) {
    modalTitle.textContent = title;
    modalBody.innerHTML = htmlContent;
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
  }

  btnCloseModal.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  /* ========================================================================
     2. PANTALLA 1: TRABAJADORES
     ======================================================================== */
  // Estado inicial de lista exprés (Puesto 12 ya tiene x1 confirmado como muestra)
  const expressCart = {
    p12: { stall: 'Puesto 12 - Doña Meche', items: 'Tomates + Cebollas', qty: 1, unitPrice: 6.30 }
  };

  const expressBadge = document.getElementById('express-badge');

  function updateExpressBadge() {
    const totalItems = Object.values(expressCart).reduce((acc, item) => acc + item.qty, 0);
    expressBadge.textContent = totalItems;
  }

  // Botones "Añadir a la lista exprés"
  const addExpressButtons = document.querySelectorAll('.btn-add-express');
  addExpressButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.stall-card');
      const stallId = card.getAttribute('data-stall-id');
      const stallName = btn.getAttribute('data-stall');
      const items = btn.getAttribute('data-items');
      const price = parseFloat(btn.getAttribute('data-price'));

      if (!expressCart[stallId]) {
        expressCart[stallId] = { stall: stallName, items, qty: 1, unitPrice: price };
      } else {
        expressCart[stallId].qty += 1;
      }

      const feedbackEl = document.getElementById(`confirm-${stallId}`);
      if (feedbackEl) {
        feedbackEl.textContent = `*Añadido x${expressCart[stallId].qty} ¡Confirmado!`;
      }

      updateExpressBadge();
    });
  });

  // Filtros rápidos ("Abierto ahora", "Acepta Yape-Plin", "<10 min")
  const filterChips = document.querySelectorAll('.filter-chip');
  const workerStalls = document.querySelectorAll('#stalls-trabajadores .stall-card');
  const workerCountLabel = document.getElementById('trabajadores-count');

  filterChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const filterType = chip.getAttribute('data-filter');

      filterChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');

      let visibleCount = 0;
      workerStalls.forEach((stall) => {
        let show = true;
        if (filterType === 'abierto') show = stall.getAttribute('data-abierto') === 'true';
        if (filterType === 'yape') show = stall.getAttribute('data-yape') === 'true';
        if (filterType === 'menos10') show = stall.getAttribute('data-menos10') === 'true';

        stall.style.display = show ? 'flex' : 'none';
        if (show) visibleCount++;
      });

      workerCountLabel.textContent = `${visibleCount} ${visibleCount === 1 ? 'puesto' : 'puestos'}`;
    });
  });

  // Widget IA Ruta Exprés
  const btnRecalcularRuta = document.getElementById('btn-recalcular-ruta');
  const aiRouteMsg = document.getElementById('ai-route-msg');
  let routeOptimized = false;

  btnRecalcularRuta.addEventListener('click', () => {
    routeOptimized = !routeOptimized;
    if (routeOptimized) {
      aiRouteMsg.innerHTML =
        '⚡ <strong>Ruta optimizada (13 min totales):</strong> Recoge primero en <em>Puesto 12 - Doña Meche</em> (4 min) y paga todo con Yape sin hacer cola.';
      btnRecalcularRuta.textContent = 'Ruta lista ✓';
    } else {
      aiRouteMsg.innerHTML =
        'Detectamos <strong>3 puestos en tu camino a casa</strong> sin desvíos mayores a 4 minutos. Tu pedido puede estar listo para recoger al pasar.';
      btnRecalcularRuta.textContent = 'Optimizar parada';
    }
  });

  // Barra inferior Trabajadores
  document.querySelectorAll('#view-trabajadores .bnav-item').forEach((navBtn) => {
    navBtn.addEventListener('click', () => {
      document.querySelectorAll('#view-trabajadores .bnav-item').forEach((b) => b.classList.remove('active'));
      navBtn.classList.add('active');

      const action = navBtn.getAttribute('data-action');
      if (action === 'trab-inicio') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (action === 'trab-puestos') {
        document.getElementById('stalls-trabajadores').scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'trab-lista') {
        const entries = Object.values(expressCart);
        let total = 0;
        const listHtml = entries
          .map((e) => {
            const sub = e.qty * e.unitPrice;
            total += sub;
            return `<li style="margin-bottom:8px;"><strong>${e.stall}</strong>: ${e.items} (x${e.qty}) — <strong>S/ ${sub.toFixed(2)}</strong></li>`;
          })
          .join('');
        openModal(
          'Tu Lista Exprés en Ruta',
          `<ul style="padding-left:18px;margin-bottom:14px;">${listHtml}</ul>
           <p style="font-size:1.05rem;margin-bottom:14px;">Total estimado: <strong>S/ ${total.toFixed(2)}</strong> (Pago con Yape/Plin al recoger)</p>
           <button type="button" class="btn-primary-orange" onclick="document.getElementById('app-modal').classList.add('hidden')">Listo, seguir comprando</button>`
        );
      } else if (action === 'trab-perfil') {
        openModal(
          'Perfil de Nayeli',
          `<p style="margin-bottom:8px;"><strong>Horario salida trabajo:</strong> 6:30 pm</p>
           <p style="margin-bottom:8px;"><strong>Trayecto habitual:</strong> 15 min hacia San Miguel</p>
           <p><strong>Método favorito:</strong> Yape / Plin</p>`
        );
      }
    });
  });

  /* ========================================================================
     3. PANTALLA 2: PARTICIPANTES DE FERIAS
     ======================================================================== */
  const recipeData = {
    guiso: {
      title: 'Sugerencia: Guiso de estación con zapallo macre y choclo serrano',
      desc: 'Encuentra zapallo fresco en el <em>Puesto 03</em> y choclo tierno en el <em>Puesto 07</em> con 15% de ahorro hoy.'
    },
    sopa: {
      title: 'Sugerencia: Sopa criolla reconfortante con papa amarilla',
      desc: 'Consigue papa amarilla seleccionada en el <em>Puesto 03</em> y queso fresco andino en el <em>Puesto 07</em>.'
    },
    ensalada: {
      title: 'Sugerencia: Ensalada fresca de temporada con choclo desgranado y queso',
      desc: 'Combina choclo serrano dulce y queso fresco del <em>Puesto 07</em>. Ideal si traes tu envase retornable.'
    }
  };

  let currentRecipeKey = 'guiso';
  const recipeChips = document.querySelectorAll('.recipe-chip');
  const recipeResult = document.getElementById('recipe-result');
  const gustosPanel = document.getElementById('gustos-panel');
  const btnEditarGustos = document.getElementById('btn-editar-gustos');
  const btnDescartarIa = document.getElementById('btn-descartar-ia');

  function renderRecipeSuggestion() {
    const selectedPrefs = Array.from(gustosPanel.querySelectorAll('input:checked')).map((i) => i.value);
    const prefTag = selectedPrefs.length ? ` • Filtro: ${selectedPrefs.join(', ')}` : '';
    const data = recipeData[currentRecipeKey];
    recipeResult.innerHTML = `<strong>${data.title}${prefTag}</strong><p>${data.desc}</p>`;
    recipeResult.classList.remove('hidden');
  }

  recipeChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      recipeChips.forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
      currentRecipeKey = chip.getAttribute('data-recipe');
      renderRecipeSuggestion();
    });
  });

  btnEditarGustos.addEventListener('click', () => {
    gustosPanel.classList.toggle('hidden');
  });

  gustosPanel.querySelectorAll('input').forEach((checkbox) => {
    checkbox.addEventListener('change', renderRecipeSuggestion);
  });

  btnDescartarIa.addEventListener('click', () => {
    recipeResult.classList.add('hidden');
    gustosPanel.classList.add('hidden');
    recipeChips.forEach((c) => c.classList.remove('active'));
  });

  // Compartir en WhatsApp (Nativo)
  function shareFairOnWhatsApp() {
    const text = encodeURIComponent(
      '¡Vamos a la Feria dominical San Miguel en el Parque de las Leyendas (8am - 4pm)! 🥕🌽 Hay zapallo macre a S/ 2.20/kg, choclo serrano y estacionamiento gratis. Mira las ofertas en Mercado Vivo.'
    );
    window.open(`https://wa.me/?text=${text}`, '_blank', 'noopener');
  }

  document.getElementById('btn-share-whatsapp').addEventListener('click', shareFairOnWhatsApp);

  // Barra inferior Ferias
  document.querySelectorAll('#view-ferias .bnav-item').forEach((navBtn) => {
    navBtn.addEventListener('click', () => {
      document.querySelectorAll('#view-ferias .bnav-item').forEach((b) => b.classList.remove('active'));
      navBtn.classList.add('active');

      const action = navBtn.getAttribute('data-action');
      if (action === 'feria-inicio') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (action === 'feria-recetas') {
        document.getElementById('feria-ai-box').scrollIntoView({ behavior: 'smooth' });
      } else if (action === 'feria-compartido') {
        shareFairOnWhatsApp();
      } else if (action === 'feria-mapa') {
        openModal(
          'Mapa — Feria Parque de las Leyendas',
          `<p style="margin-bottom:10px;"><strong>Entrada Peatonal:</strong> Puerta Principal Parque de las Leyendas</p>
           <p style="margin-bottom:10px;"><strong>Pasillo A:</strong> Verduras y tubérculos (Puesto 03)</p>
           <p style="margin-bottom:10px;"><strong>Pasillo B:</strong> Lácteos y granos andinos (Puesto 07)</p>
           <p><strong>Estacionamiento gratuito:</strong> Ingreso lateral Av. La Marina.</p>`
        );
      }
    });
  });

  /* ========================================================================
     4. PANTALLA 3: ADULTOS MAYORES SIN EXPERIENCIA DIGITAL
     ======================================================================== */
  const seniorView = document.getElementById('view-mayores');
  const btnToggleFont = document.getElementById('btn-toggle-font');
  const seniorAiHelper = document.getElementById('senior-ai-helper');
  const btnCloseSeniorAi = document.getElementById('btn-close-senior-ai');
  const btnSeniorGuide = document.getElementById('btn-senior-guide');
  const reserveButtons = document.querySelectorAll('.btn-reserve-senior');
  const reservedCountEl = document.getElementById('senior-reserved-count');
  const seniorStepText = document.getElementById('senior-step-text');
  const btnOpenSeniorConfirm = document.getElementById('btn-open-senior-confirm');

  const reservedItems = new Set();

  // Botón para agrandar la letra
  btnToggleFont.addEventListener('click', () => {
    const isLarge = seniorView.classList.toggle('font-large');
    btnToggleFont.textContent = isLarge ? 'A- Letra normal' : 'A+ Agrandar letra';
  });

  // Cerrar apartado de IA de ayuda
  btnCloseSeniorAi.addEventListener('click', () => {
    seniorAiHelper.classList.add('hidden');
  });

  btnSeniorGuide.addEventListener('click', () => {
    openModal(
      'Guía Rápida en 2 Pasos',
      `<p style="font-size:1.05rem;margin-bottom:10px;"><strong>1.</strong> Toca el botón verde <em>"Reservar este producto"</em> en los puestos que elijas.</p>
       <p style="font-size:1.05rem;margin-bottom:14px;"><strong>2.</strong> Baja hasta el botón naranja <em>"Confirmar pedido"</em> y escribe solo tu nombre y celular.</p>
       <button type="button" class="btn-primary-orange" onclick="document.getElementById('app-modal').classList.add('hidden')">Entendido</button>`
    );
  });

  // Reservar producto
  reserveButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const itemName = btn.getAttribute('data-item');
      if (reservedItems.has(itemName)) {
        reservedItems.delete(itemName);
        btn.classList.remove('reserved');
        btn.textContent = 'Reservar este producto';
      } else {
        reservedItems.add(itemName);
        btn.classList.add('reserved');
        btn.textContent = '✓ Producto reservado';
      }
      reservedCountEl.innerHTML = `Productos reservados: <strong>${reservedItems.size}</strong>`;
    });
  });

  // Confirmar pedido (Paso 2 de 2: solo nombre y celular)
  btnOpenSeniorConfirm.addEventListener('click', () => {
    seniorStepText.textContent = 'Paso 2 de 2: Confirma tu pedido';
    const itemsList =
      reservedItems.size > 0
        ? Array.from(reservedItems).join(', ')
        : 'Tomates y Cebollas (Puesto 12 - selección rápida)';

    openModal(
      'Paso 2 de 2: Confirmar pedido',
      `<p style="margin-bottom:12px;"><strong>Tu reserva:</strong> ${itemsList}</p>
       <form id="senior-confirm-form">
         <label for="senior-name"><strong>Tu Nombre:</strong></label>
         <input type="text" id="senior-name" class="senior-input" placeholder="Ej. Sra. Carmen" required />
         <label for="senior-phone"><strong>Tu Celular:</strong></label>
         <input type="tel" id="senior-phone" class="senior-input" placeholder="Ej. 987 654 321" required />
         <button type="submit" class="btn-primary-orange" style="font-size:1.05rem;padding:14px;">
           Enviar pedido ahora
         </button>
       </form>`
    );

    const form = document.getElementById('senior-confirm-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('senior-name').value.trim();
      const phone = document.getElementById('senior-phone').value.trim();
      openModal(
        '¡Pedido Confirmado!',
        `<p style="font-size:1.08rem;margin-bottom:10px;">Gracias, <strong>${name}</strong>.</p>
         <p style="margin-bottom:14px;">El casero ya recibió tu reserva y te llamará al <strong>${phone}</strong> cuando esté lista.</p>
         <button type="button" class="btn-primary-orange" onclick="document.getElementById('app-modal').classList.add('hidden')">Cerrar</button>`
      );
      seniorStepText.textContent = 'Paso 1 de 2: Elige tus productos';
    });
  });

  // Barra inferior Adultos Mayores
  document.querySelectorAll('#view-mayores .bnav-item').forEach((navBtn) => {
    navBtn.addEventListener('click', () => {
      document.querySelectorAll('#view-mayores .bnav-item').forEach((b) => b.classList.remove('active'));
      navBtn.classList.add('active');

      const action = navBtn.getAttribute('data-action');
      if (action === 'mayor-inicio') {
        seniorStepText.textContent = 'Paso 1 de 2: Elige tus productos';
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (action === 'mayor-pedidos') {
        const list =
          reservedItems.size > 0
            ? `<ul style="padding-left:18px;">${Array.from(reservedItems)
                .map((i) => `<li style="margin-bottom:6px;">${i}</li>`)
                .join('')}</ul>`
            : '<p>Aún no has reservado productos. Toca "Reservar este producto" en cualquier puesto.</p>';
        openModal('Mis Pedidos Reservados', list);
      } else if (action === 'mayor-ayuda') {
        seniorAiHelper.classList.remove('hidden');
        seniorAiHelper.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});