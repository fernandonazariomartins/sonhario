// Troque pelo seu ID do Associados Amazon (termina em -20) quando a conta estiver aprovada.
export const AMAZON_TAG = 'SEU-ID-20';
export const amazon = (asin) => `https://www.amazon.com.br/dp/${asin}/?tag=${AMAZON_TAG}`;
