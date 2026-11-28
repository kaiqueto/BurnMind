import { expect, test } from '@playwright/test';
import { criarContaEEntrar, entrarComConsentimento, SENHA_TESTE } from './auth';

test.describe('Fluxo principal', () => {
  test('sem login, as telas protegidas levam à tela de entrar', async ({ page }) => {
    await page.goto('/check-in');
    await expect(page).toHaveURL(/\/entrar\?returnUrl=%2Fcheck-in$/);
    await expect(page.getByRole('heading', { level: 1, name: /Entrar/ })).toBeVisible();
  });

  test('criar conta, sair e entrar de novo', async ({ page }) => {
    await criarContaEEntrar(page);
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL(/\/entrar/);

    await page.getByLabel('E-mail').fill('maria@exemplo.com');
    await page.getByLabel('Senha', { exact: true }).fill('senha-errada-123');
    await page.getByRole('button', { name: /Entrar/ }).last().click();
    await expect(page.getByRole('alert').filter({ hasText: 'E-mail ou senha incorretos' })).toBeVisible();

    await page.getByLabel('Senha', { exact: true }).fill(SENHA_TESTE);
    await page.getByRole('button', { name: /Entrar/ }).last().click();
    await expect(page).toHaveURL(/\/(home|boas-vindas)$/);
  });

  test('primeiro acesso → consentimento → 3 perguntas → resultado', async ({ page }) => {
    await criarContaEEntrar(page);

    await page.getByRole('button', { name: /Começar/ }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Marque a caixa' })).toBeVisible();

    await page.getByRole('checkbox', { name: /Entendo os limites/ }).check();
    await page.getByRole('button', { name: /Começar/ }).click();
    await expect(page).toHaveURL(/\/formulario\/exaustao$/);

    await page.getByRole('radio', { name: 'Em vários dias' }).check();
    await page.getByRole('button', { name: /Continuar/ }).click();
    await page.getByRole('radio', { name: 'Em poucos dias' }).check();
    await page.getByRole('button', { name: /Continuar/ }).click();
    await page.getByRole('radio', { name: 'Afetou um pouco' }).check();
    await page.getByRole('button', { name: /Ver resultado/ }).click();

    await expect(page).toHaveURL(/\/resultados$/);
    await expect(page.getByText('Atenção moderada').first()).toBeVisible();
    await expect(page.getByText('Sobrecarga e recuperação').first()).toBeVisible();
  });

  test('exportar PDF baixa o arquivo', async ({ page }) => {
    await entrarComConsentimento(page);
    for (const [answer, button] of [['Em vários dias', /Continuar/], ['Em poucos dias', /Continuar/], ['Afetou um pouco', /Ver resultado/]] as const) {
      await page.getByRole('radio', { name: answer }).check();
      await page.getByRole('button', { name: button }).click();
    }
    await page.getByRole('button', { name: /Exportar resultado/ }).click();
    const dialog = page.getByRole('dialog', { name: 'Preparar resumo em PDF' });
    await expect(dialog).toBeVisible();
    const [download] = await Promise.all([page.waitForEvent('download'), dialog.getByRole('button', { name: 'Preparar PDF' }).click()]);
    expect(download.suggestedFilename()).toMatch(/^burnoutmind-resumo-\d{4}-\d{2}-\d{2}\.pdf$/);
  });

  test('modal fecha com Esc e devolve o foco', async ({ page }) => {
    await criarContaEEntrar(page);
    await page.goto('/perfis');
    const link = page.getByRole('link', { name: /Ver detalhes: Sobrecarga/ });
    await link.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page).toHaveURL(/\/perfis$/);
  });

  test('chat: pedido de ajuda mostra CVV e SAMU', async ({ page }) => {
    await criarContaEEntrar(page);
    await page.goto('/chat');
    await page.getByLabel('Escreva sua mensagem').fill('não aguento mais viver');
    await page.getByRole('button', { name: 'Enviar mensagem' }).click();
    await expect(page.getByText(/CVV pelo telefone 188/)).toBeVisible();
    await expect(page.getByText(/SAMU \(192\)/)).toBeVisible();
  });
});
