/**
 * Módulo Storage
 * Responsável por gerenciar os dados no localStorage com política de expiração.
 */

// Chave base para armazenar os dados no localStorage
const STORAGE_KEY = 'stitch_cinema_data';
// Tempo de expiração: 1 semana em milissegundos
const EXPIRATION_TIME_MS = 7 * 24 * 60 * 60 * 1000; 

/**
 * Retorna os dados armazenados, lidando com a expiração.
 * @returns {Object|null} Os dados salvos ou null se estiverem vazios/expirados.
 */
export function getSavedData() {
    const rawData = localStorage.getItem(STORAGE_KEY);
    
    if (!rawData) {
        return null; // Nenhum dado encontrado
    }

    try {
        const data = JSON.parse(rawData);
        const now = new Date().getTime();

        // Verifica se os dados expiraram
        if (data.timestamp && (now - data.timestamp > EXPIRATION_TIME_MS)) {
            console.warn('Dados expirados (mais de 1 semana). Limpando localStorage...');
            clearData();
            return null;
        }

        return data.payload;
    } catch (error) {
        console.error('Erro ao ler do localStorage:', error);
        return null;
    }
}

/**
 * Salva ou atualiza os dados no localStorage e renova o timestamp de expiração.
 * @param {Object} payload Objeto contendo os dados dos cálculos a serem salvos.
 */
export function saveData(payload) {
    const dataToSave = {
        payload: payload,
        timestamp: new Date().getTime() // Armazena o momento exato em que foi salvo
    };

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
        console.log('Dados salvos com sucesso no localStorage.');
    } catch (error) {
        console.error('Erro ao salvar no localStorage:', error);
    }
}

/**
 * Adiciona um novo cálculo ao histórico persistido.
 * Esta é uma função utilitária para facilitar a adição de cálculos ao longo do uso do SPA.
 * @param {String} type Tipo do cálculo (ex: 'distancia_tela', 'acustica')
 * @param {Object} result Dados do resultado calculado
 */
export function addCalculation(type, result) {
    // 1. Pega os dados atuais (ou cria um objeto vazio se não existir)
    const currentData = getSavedData() || {};
    
    // 2. Cria a lista para este tipo caso não exista
    if (!currentData[type]) {
        currentData[type] = [];
    }
    
    // 3. Adiciona o novo resultado com a data daquele cálculo específico
    currentData[type].push({
        ...result,
        calculatedAt: new Date().toISOString()
    });
    
    // 4. Salva a estrutura atualizada
    saveData(currentData);
}

/**
 * Limpa todos os dados salvos relacionados ao app.
 */
export function clearData() {
    localStorage.removeItem(STORAGE_KEY);
}

// ---------------------------------------------------------
// Exemplo de como testar essa lógica pelo console do navegador:
// ---------------------------------------------------------
/*
import { addCalculation, getSavedData } from './storage.js';

// Simulando um cálculo feito pelo usuário
addCalculation('distancia_tela', { 
    tamanhoPolegadas: 100, 
    distanciaIdealMetros: 3.0 
});

console.log("Meus dados:", getSavedData());
*/
