// Conta do administrador: só ela vê o atalho do painel. Quem decide de verdade é o banco
// (função painel_admin), que recusa qualquer outra conta.
export const ADMIN_EMAIL = 'fernandonazariomartins@gmail.com';
export const ehAdmin = (usuario) => (usuario?.email || '').toLowerCase() === ADMIN_EMAIL;
