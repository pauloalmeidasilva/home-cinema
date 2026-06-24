/**
 * Main application script.
 * Controlador central do SPA e vinculador de eventos.
 */

import { getSavedData } from './storage.js';

document.addEventListener('DOMContentLoaded', () => {
    console.log('Stitch Cinema Inicializado!');
    
    // Inicializa a interface verificando dados expirados ao carregar a página
    // A própria chamada de getSavedData() já executa a limpeza se necessário.
    const historicalData = getSavedData();
    if (historicalData) {
        console.log('Dados históricos carregados (válidos por 1 semana):', historicalData);
    } else {
        console.log('Nenhum dado histórico recente encontrado.');
    }

    // Modal da Imagem do Diagrama
    const imageModal = document.getElementById("image-modal");
    const diagramImg = document.getElementById("diagram-img");
    const modalImg = document.getElementById("modal-img");
    const spanClose = document.querySelector(".close-modal");

    if (imageModal && diagramImg && modalImg && spanClose) {
        diagramImg.addEventListener('click', function() {
            imageModal.classList.add("show");
            modalImg.src = this.src;
        });

        spanClose.addEventListener('click', function() { 
            imageModal.classList.remove("show");
        });

        imageModal.addEventListener('click', function(e) {
            if (e.target === imageModal) {
                imageModal.classList.remove("show");
            }
        });
    }

    // Lógica da Calculadora de Projeção
    const btnCalculate = document.getElementById('btn-calculate');
    const resultsDashboard = document.getElementById('results-dashboard');

    if (btnCalculate && resultsDashboard) {
        btnCalculate.addEventListener('click', () => {
            // 1. Obter valores
            const roomLength = parseFloat(document.getElementById('room-length').value);
            const roomWidth = parseFloat(document.getElementById('room-width').value);
            const roomHeight = parseFloat(document.getElementById('room-height').value);
            const screenInches = parseFloat(document.getElementById('screen-inches').value);
            const viewerDistance = parseFloat(document.getElementById('viewer-distance').value);
            const viewerHeight = parseFloat(document.getElementById('viewer-height').value);

            // Validação simples
            if (isNaN(roomLength) || isNaN(roomWidth) || isNaN(roomHeight) || isNaN(screenInches) || isNaN(viewerDistance) || isNaN(viewerHeight)) {
                alert('Por favor, preencha todos os campos corretamente com números.');
                return;
            }

            // 2. Cálculos de Tela (Proporção 16:9)
            // Fórmulas baseadas na diagonal:
            const diagonalMeters = screenInches * 0.0254;
            const screenWidthM = diagonalMeters * 0.8716;
            const screenHeightM = diagonalMeters * 0.4903;

            // 3. Cálculos de Visão (THX / SMPTE) e Altura da Tela
            // THX Ideal (aprox. 40°): Distância(m) = Diagonal(polegadas) * 0.030238
            const thxDistanceM = screenInches * 0.030238;
            // SMPTE Ideal (aprox. 30°): Distância(m) = Diagonal(polegadas) * 0.041639
            const smpteDistanceM = screenInches * 0.041639;

            // Altura de Instalação Recomendada (Ergonomia visual)
            // O ideal é que os olhos fiquem alinhados com o 1/3 inferior da tela.
            // Altura dos Olhos = Base da Tela + (Altura da Tela / 3)
            // Base da Tela = Altura dos Olhos - (Altura da Tela / 3)
            let screenBottomM = viewerHeight - (screenHeightM / 3);
            if (screenBottomM < 0.2) { 
                screenBottomM = 0.2; // Altura mínima de bom senso
            }

            // 4. Cálculos do Projetor e Posicionamento
            let lensDistance = roomLength - 0.5;
            if (lensDistance < 0) lensDistance = 0.1;

            const maxThrowRatio = lensDistance / screenWidthM;
            
            let projectorType = "Padrão (Standard)";
            let positionHint = "Atrás ou ao meio da sala (montado no teto).";

            if (maxThrowRatio < 0.4) {
                projectorType = "Ultra-Curta Distância (UST)";
                positionHint = "No chão ou rack, quase colado à tela.";
                lensDistance = screenWidthM * 0.25; 
            } else if (maxThrowRatio < 1.0) {
                projectorType = "Curta Distância (Short Throw)";
                positionHint = "Frente da sala, montado no teto próximo à tela.";
                lensDistance = screenWidthM * 0.8;
                if (lensDistance > roomLength - 0.5) lensDistance = roomLength - 0.5;
            }

            // 5. Cálculos de Luminosidade (ANSI Lumens)
            const screenArea = screenWidthM * screenHeightM;
            // Diretrizes padrão de mercado para projetores baseadas em lux (lumens por m²)
            const lumensDark = Math.round(screenArea * 300);   // ~300 lux para cinema dedicado escuro
            const lumensMedium = Math.round(screenArea * 600); // ~600 lux para penumbra
            const lumensBright = Math.round(screenArea * 1000);// ~1000 lux para luz acesa/dia

            // 6. Atualizar o DOM
            document.getElementById('res-screen-width').textContent = screenWidthM.toFixed(2) + ' m';
            document.getElementById('res-screen-height').textContent = screenHeightM.toFixed(2) + ' m';
            
            document.getElementById('res-thx-distance').textContent = thxDistanceM.toFixed(2) + ' m';
            document.getElementById('res-smpte-distance').textContent = smpteDistanceM.toFixed(2) + ' m';
            document.getElementById('res-screen-bottom').textContent = screenBottomM.toFixed(2) + ' m';

            document.getElementById('res-projector-type').textContent = projectorType;
            document.getElementById('res-throw-ratio').textContent = `Até ${maxThrowRatio.toFixed(2)}`;

            document.getElementById('res-lumens-dark').textContent = lumensDark.toLocaleString('pt-BR') + ' lm';
            document.getElementById('res-lumens-medium').textContent = lumensMedium.toLocaleString('pt-BR') + ' lm';
            document.getElementById('res-lumens-bright').textContent = lumensBright.toLocaleString('pt-BR') + ' lm';
            
            document.getElementById('res-lens-distance').textContent = lensDistance.toFixed(2) + ' m';
            document.getElementById('res-position-hint').textContent = positionHint;

            // Mostrar o painel com animação
            resultsDashboard.style.display = 'block';
            void resultsDashboard.offsetWidth; // Force reflow
            resultsDashboard.classList.add('active');
            
            // Rolar suavemente para os resultados
            resultsDashboard.scrollIntoView({ behavior: 'smooth' });

            // 7. Salvar histórico
            import('./storage.js').then(storage => {
                storage.addCalculation('configuracao_completa', {
                    room: { l: roomLength, w: roomWidth, h: roomHeight },
                    viewer: { distance: viewerDistance, eyeHeight: viewerHeight },
                    screenInches: screenInches,
                    screenWidthM: screenWidthM,
                    projectorType: projectorType,
                    throwRatio: maxThrowRatio,
                    thxDistance: thxDistanceM,
                    smpteDistance: smpteDistanceM
                });
            });
        });
    }

    // Lógica da Geração de PDF (usando html2pdf.js)
    const btnGeneratePdf = document.getElementById('btn-generate-pdf');
    if (btnGeneratePdf && resultsDashboard) {
        btnGeneratePdf.addEventListener('click', () => {
            // 1. Ocultar o botão temporariamente
            btnGeneratePdf.style.display = 'none';

            // 2. Corrigir opacidade e fundos para o motor do PDF (html2canvas bug)
            resultsDashboard.classList.remove('fade-in');
            resultsDashboard.style.opacity = '1';
            resultsDashboard.style.backgroundColor = '#FFFFFF';
            resultsDashboard.style.padding = '20px';

            // 3. Capturar os dados que o usuário informou no formulário
            const roomLength = document.getElementById('room-length').value;
            const roomWidth = document.getElementById('room-width').value;
            const roomHeight = document.getElementById('room-height').value;
            const screenInches = document.getElementById('screen-inches').value;
            const viewerDistance = document.getElementById('viewer-distance').value;
            const viewerHeight = document.getElementById('viewer-height').value;

            // 4. Configuração elegante do PDF
            const opt = {
                margin:       10,
                filename:     'Projeto_Stitch_HomeCinema.pdf',
                image:        { type: 'jpeg', quality: 1.0 },
                html2canvas:  { scale: 2, useCORS: true, scrollY: 0, windowWidth: document.documentElement.offsetWidth, backgroundColor: '#FFFFFF' },
                jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            const currentScroll = window.scrollY;
            window.scrollTo(0, 0);

            // 5. Injetar Cabeçalho e Tabela de Dados Informados no DOM
            const pdfHeader = document.createElement('div');
            pdfHeader.innerHTML = `
                <div style="text-align: center; margin-bottom: 20px;">
                    <h1 style="color: #1A1D20; font-family: 'Outfit', sans-serif; font-size: 28px;">Stitch <span style="color: #E50914;">Cinema</span></h1>
                    <p style="color: #6C757D; font-family: 'Inter', sans-serif; margin-top: 5px;">Relatório de Posicionamento e Projeção</p>
                </div>
                <div style="margin-bottom: 25px; padding: 15px; border: 1px solid #E9ECEF; border-radius: 8px; background-color: #F8F9FA;">
                    <h4 style="margin-bottom: 12px; color: #1A1D20; font-family: 'Outfit', sans-serif;">Dados do Projeto:</h4>
                    <ul style="list-style: none; padding: 0; margin: 0; color: #1A1D20; font-family: 'Inter', sans-serif; font-size: 14px; display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
                        <li><strong>Dimensões do Cômodo:</strong> ${roomWidth}m (L) x ${roomLength}m (C) x ${roomHeight}m (A)</li>
                        <li><strong>Tamanho da Tela:</strong> ${screenInches}" (Polegadas)</li>
                        <li><strong>Distância do Sofá:</strong> ${viewerDistance}m</li>
                        <li><strong>Altura dos Olhos:</strong> ${viewerHeight}m</li>
                    </ul>
                </div>
            `;
            resultsDashboard.insertBefore(pdfHeader, resultsDashboard.firstChild);

            // 6. Gerar o PDF
            html2pdf().set(opt).from(resultsDashboard).save().then(() => {
                // Restaurar interface após o download
                resultsDashboard.removeChild(pdfHeader);
                btnGeneratePdf.style.display = 'inline-flex';
                resultsDashboard.style.padding = '0';
                window.scrollTo(0, currentScroll);
            }).catch(err => {
                console.error("Erro ao gerar PDF:", err);
                alert("Ocorreu um erro ao gerar o PDF. Verifique o console.");
                btnGeneratePdf.style.display = 'inline-flex';
                resultsDashboard.style.padding = '0';
                window.scrollTo(0, currentScroll);
            });
        });
    }
});
