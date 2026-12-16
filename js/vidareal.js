(function(globalScope) {
    'use strict';

    const EVERYDAY_EXAMPLES = [
        {
            cat: 'dinero',
            title: '1. Repartir cuenta con propina',
            problem: 'La cena cuesta 140 Bs. entre 7 amigos y dejan 10% de propina. ¿Cuánto paga cada uno?',
            steps: '10% de 140 = 14 Bs. Total con propina: 140 + 14 = 154 Bs. Divide entre 7: 154 ÷ 7 = 22 Bs.',
            result: '22 Bs. por persona',
        },
        {
            cat: 'compras',
            title: '2. Descuento real del 25%',
            problem: 'Unos tenis cuestan 80 Bs. y tienen un 25% de descuento. ¿Cuánto pagas?',
            steps: '25% es la cuarta parte: 80 ÷ 4 = 20 Bs. de ahorro. Resta al precio: 80 − 20 = 60 Bs.',
            result: '60 Bs.',
        },
        {
            cat: 'compras',
            title: '3. ¿Qué paquete sale más barato?',
            problem: 'Café A: 500 g por 6 Bs. Café B: 250 g por 3,50 Bs. ¿Cuál conviene?',
            steps: 'Lleva el Café B a 500 g multiplicando por 2: 3,50 × 2 = 7 Bs. Como 6 Bs. < 7 Bs., gana el Café A.',
            result: 'Café A (ahorras 1 Bs. por 500 g)',
        },
        {
            cat: 'dinero',
            title: '4. Vuelta rápida en efectivo',
            problem: 'Pagas una compra de 13,40 Bs. con un billete de 20 Bs. ¿Cuánto te devuelven?',
            steps: 'Completa hasta 14 Bs. (+0,60 Bs.) y luego de 14 Bs. hasta 20 Bs. (+6 Bs.) → 6,60 Bs.',
            result: '6,60 Bs.',
        },
        {
            cat: 'compras',
            title: '5. Calcular el 15% de descuento',
            problem: 'Una chaqueta vale 120 Bs. con 15% de descuento. ¿Cuánto descuentan?',
            steps: '10% de 120 = 12 Bs. La mitad de 12 es 6 Bs. (5%). Suma ambos: 12 + 6 = 18 Bs.',
            result: '18 Bs. de descuento (pagas 102 Bs.)',
        },
        {
            cat: 'dinero',
            title: '6. Meta de ahorro anual',
            problem: 'Si apartas 45 Bs. cada semana durante un año (52 semanas), ¿cuánto juntas?',
            steps: 'Descompón 45 × 52 = (45 × 50) + (45 × 2) = 2.250 + 90 = 2.340 Bs.',
            result: '2.340 Bs.',
        },
        {
            cat: 'tiempo',
            title: '7. Horas decimales a minutos',
            problem: 'Una tarea lleva 1,75 horas. ¿Cuántas horas y minutos son exactamente?',
            steps: 'La parte entera es 1 h. El 0,75 son tres cuartos de hora (60 × 0,75 = 45 min).',
            result: '1 h y 45 min',
        },
        {
            cat: 'tiempo',
            title: '8. Tiempo estimado de viaje',
            problem: 'Faltan 240 km para llegar y conduces a unos 80 km/h de media. ¿Cuánto tardas?',
            steps: 'Divide distancia entre velocidad: 240 ÷ 80 = 24 ÷ 8 = 3 horas.',
            result: '3 horas',
        },
        {
            cat: 'compras',
            title: '9. Regla de 3 en una receta',
            problem: 'Una receta para 4 personas pide 300 g de harina. ¿Cuánto necesitas para 6 personas?',
            steps: 'Para 1 persona: 300 ÷ 4 = 75 g. Para 6 personas: 75 × 6 = 450 g (o 300 + la mitad = 450 g).',
            result: '450 g de harina',
        },
        {
            cat: 'dinero',
            title: '10. Añadir el 16% de IVA',
            problem: 'Un servicio cuesta 200 Bs. sin IVA. ¿Cuál es el total con 16% de IVA?',
            steps: '10% de 200 = 20 Bs., 5% = 10 Bs. y 1% = 2 Bs. Suma: 200 + 20 + 10 + 2 = 232 Bs.',
            result: '232 Bs.',
        },
        {
            cat: 'tiempo',
            title: '11. Baldosas para una habitación',
            problem: 'Un cuarto mide 4 m × 3 m y cada caja de baldosas cubre 2 m². ¿Cuántas cajas compras?',
            steps: 'Área = 4 × 3 = 12 m². Divide entre lo que cubre cada caja: 12 ÷ 2 = 6 cajas.',
            result: '6 cajas',
        },
        {
            cat: 'compras',
            title: '12. Precio por unidad en oferta 3×2',
            problem: 'Tres botellas de 3 Bs. cada una están en oferta 3×2. ¿A cuánto sale cada botella?',
            steps: 'Pagas 2 botellas: 3 × 2 = 6 Bs. por 3 botellas. Divide: 6 ÷ 3 = 2 Bs. cada una.',
            result: '2 Bs. por botella',
        },
        {
            cat: 'dinero',
            title: '13. Sueldo por hora real',
            problem: 'Ganas 1.600 Bs. al mes trabajando 160 horas. ¿Cuánto vale cada hora?',
            steps: 'Quita un cero a ambos y divide: 1.600 ÷ 160 = 160 ÷ 16 = 10 Bs. la hora.',
            result: '10 Bs. / hora',
        },
        {
            cat: 'tiempo',
            title: '14. Consumo de combustible',
            problem: 'Tu coche gasta 6 litros cada 100 km. ¿Cuántos litros necesitas para 350 km?',
            steps: '350 km son 3,5 bloques de 100 km. Multiplica: (6 × 3) + (6 × 0,5) = 18 + 3 = 21 litros.',
            result: '21 litros',
        },
        {
            cat: 'dinero',
            title: '15. Cuotas sin intereses',
            problem: 'Un portátil de 720 Bs. se paga en 12 cuotas iguales. ¿Cuánto es al mes?',
            steps: 'Divide 72 ÷ 12 = 6 y añade el cero que apartaste → 60 Bs. al mes.',
            result: '60 Bs. / mes',
        },
        {
            cat: 'compras',
            title: '16. Doble descuento engañoso (20% + 10%)',
            problem: 'Algo de 100 Bs. tiene 20% y luego 10% adicional. ¿Es un 30% total?',
            steps: 'No: tras el 20% queda en 80 Bs. El 10% de 80 Bs. son 8 Bs. → pagas 80 − 8 = 72 Bs. (28% total).',
            result: '72 Bs. (28%, no 30%)',
        },
        {
            cat: 'tiempo',
            title: '17. Duración de una película o clase',
            problem: 'Empieza a las 18:40 y dura 115 minutos. ¿A qué hora termina?',
            steps: '115 min = 1 h (60 min) + 55 min. 18:40 + 1 h = 19:40; + 20 min = 20:00; + 35 min = 20:35.',
            result: '20:35',
        },
        {
            cat: 'dinero',
            title: '18. Suscripción mensual vs anual',
            problem: 'Un plan cuesta 9 Bs. al mes o 90 Bs. al año. ¿Cuánto ahorras con el anual?',
            steps: '12 meses × 9 Bs. = 108 Bs. Resta el plan anual: 108 − 90 = 18 Bs. (2 meses gratis).',
            result: 'Ahorras 18 Bs. al año',
        },
        {
            cat: 'tiempo',
            title: '19. Repartir botellas de agua en vasos',
            problem: 'Tienes una garrafa de 5 litros y vasos de 250 ml. ¿Cuántos vasos llenas?',
            steps: '5 litros = 5.000 ml. En cada litro caben 4 vasos (1.000 ÷ 250 = 4) → 5 × 4 = 20 vasos.',
            result: '20 vasos',
        },
        {
            cat: 'compras',
            title: '20. Comprobar peso y precio en frutería',
            problem: 'Las manzanas están a 2,40 Bs./kg y compras 1,5 kg. ¿Cuánto debes pagar?',
            steps: '1 kg vale 2,40 Bs. y medio kilo vale 1,20 Bs. Suma ambos: 2,40 + 1,20 = 3,60 Bs.',
            result: '3,60 Bs.',
        },
    ];

    function initVidaRealUI() {
        const listEl = document.getElementById('vidareal-list');
        const filterBtns = document.querySelectorAll('.btn-vr-filter');
        if (!listEl) return;

        let activeCat = 'all';

        function renderList() {
            while (listEl.firstChild) listEl.removeChild(listEl.firstChild);
            const filtered = activeCat === 'all'
                ? EVERYDAY_EXAMPLES
                : EVERYDAY_EXAMPLES.filter(item => item.cat === activeCat);

            filtered.forEach((item, idx) => {
                const card = document.createElement('article');
                card.className = 'vr-card';

                const title = document.createElement('h3');
                title.className = 'vr-title';
                const cleanTitle = item.title.replace(/^\d+\.\s*/, '');
                title.textContent = `${idx + 1}. ${cleanTitle}`;

                const prob = document.createElement('p');
                prob.className = 'vr-problem';
                prob.textContent = item.problem;

                const steps = document.createElement('p');
                steps.className = 'vr-steps';
                steps.textContent = item.steps;

                const res = document.createElement('p');
                res.className = 'vr-result';
                res.textContent = `Resultado: ${item.result}`;

                card.appendChild(title);
                card.appendChild(prob);
                card.appendChild(steps);
                card.appendChild(res);
                listEl.appendChild(card);
            });
        }

        filterBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                activeCat = this.dataset.cat || 'all';
                filterBtns.forEach(b => {
                    const isSel = b === this;
                    b.classList.toggle('active', isSel);
                    b.setAttribute('aria-pressed', String(isSel));
                });
                renderList();
            });
        });

        renderList();
    }

    const api = Object.freeze({
        EVERYDAY_EXAMPLES,
        initVidaRealUI,
    });

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = api;
    } else {
        globalScope.MenteAgilVidaReal = api;
    }
})(typeof window !== 'undefined' ? window : globalThis);
