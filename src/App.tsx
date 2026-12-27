import { useState, type FormEvent } from 'react'
import './App.css'

function validateCnpj(cnpj: string): boolean {
  if (!/^\d{14}$/.test(cnpj)) {
    return false
  }

  if (/^(\d)\1{13}$/.test(cnpj)) {
    return false
  }

  function calculateDigit(base: string, weights: number[]): number {
    const sum = [...base].reduce(
      (total, digit, index) => total + Number(digit) * weights[index],
      0,
    )
    const remainder = sum % 11

    return remainder < 2 ? 0 : 11 - remainder
  }

  const firstTwelveDigits = cnpj.slice(0, 12)
  const firstDigit = calculateDigit(firstTwelveDigits, [
    5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2,
  ])
  const secondDigit = calculateDigit(
    `${firstTwelveDigits}${firstDigit}`,
    [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2],
  )

  return cnpj === `${firstTwelveDigits}${firstDigit}${secondDigit}`
}

// Type da resposta da api
type ReceitaWsResponse = {
  status: string
  message?: string
  cnpj?: string
  nome?: string
  fantasia?: string
  situacao?: string
  municipio?: string
  uf?: string
}

function App() {
  const [cnpj, setCnpj] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [empresa, setEmpresa] = useState<ReceitaWsResponse | null>(null)
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMensagem('')
    setEmpresa(null)

    if (!validateCnpj(cnpj)) {
      setMensagem('CNPJ inválido. Confira os 14 números.')
      return
    }

    setCarregando(true)

    try {
      const response = await fetch(`/api/receita/${cnpj}`)
      const dados: ReceitaWsResponse = await response.json()

      if (!response.ok) {
        throw new Error(dados.message ?? `Erro HTTP ${response.status}`)
      }

      if (dados.status !== 'OK') {
        setMensagem(dados.message ?? 'A API não retornou uma consulta válida.')
        return
      }

      if (!dados.cnpj || !dados.nome) {
        throw new Error('A resposta da API não contém os dados esperados.')
      }

      setEmpresa(dados)
    } catch (error) {
      console.error('Erro ao consultar a ReceitaWS:', error)
      setMensagem(
        error instanceof Error
          ? `Falha na consulta: ${error.message}`
          : 'Ocorreu um erro inesperado na consulta.',
      )
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="app-shell">
      <div className="ambient-glow" aria-hidden="true" />

      <div className="app-container">
        <header className="topbar">
          <a className="brand" href="/" aria-label="Consulta CNPJ - início">
            <span className="brand-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path
                  d="M7 3.75h7l4.25 4.5v12H7a2 2 0 0 1-2-2v-12a2.5 2.5 0 0 1 2-2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 4v5h4M8.5 13h6M8.5 16.5h6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="brand-copy">
              <span className="brand-name">Consulta CNPJ</span>
              <span className="brand-caption">INFORMAÇÃO EMPRESARIAL</span>
            </span>
          </a>

          <span className="topbar-note">
            <span className="live-indicator" aria-hidden="true" />
            Dados públicos
          </span>
        </header>

        <main className="main-content">
          <section className="lookup-card" aria-labelledby="page-title">
            <div className="card-intro">
              <p className="eyebrow">
                <span className="eyebrow-line" aria-hidden="true" />
                PESQUISA EMPRESARIAL
              </p>
              <h1 id="page-title">
                Encontre os dados
                <br className="desktop-break" /> de uma empresa.
              </h1>
              <p className="description">
                Consulte informações cadastrais de empresas brasileiras usando
                o número do CNPJ.
              </p>
            </div>

            <form className="search-form" onSubmit={handleSubmit}>
              <label className="field-label" htmlFor="cnpj">
                CNPJ
              </label>
              <div className="search-control">
                <div className="input-wrap">
                  <svg
                    className="input-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="10.8"
                      cy="10.8"
                      r="6.3"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <path
                      d="m15.5 15.5 4 4"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                  <input
                    id="cnpj"
                    name="cnpj"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="Digite os 14 números"
                    maxLength={14}
                    value={cnpj}
                    onChange={(event) => setCnpj(event.target.value)}
                    required
                    disabled={carregando}
                    aria-describedby="cnpj-hint"
                  />
                </div>
                <button type="submit" disabled={carregando}>
                  <span>{carregando ? 'Buscando...' : 'Buscar empresa'}</span>
                  {!carregando && (
                    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                      <path
                        d="M4 10h12m-5-5 5 5-5 5"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </button>
              </div>
              <p className="field-hint" id="cnpj-hint">
                Digite somente os números, sem pontos ou traços.
              </p>
            </form>

            <section
              className="result-region"
              aria-live="polite"
              aria-busy={carregando}
            >
              {mensagem && <p className="feedback">{mensagem}</p>}

              {empresa && (
                <div className="company-result">
                  <div className="result-heading">
                    <div className="company-title">
                      <p className="eyebrow">EMPRESA ENCONTRADA</p>
                      <h2>{empresa.nome}</h2>
                    </div>
                    {empresa.situacao && (
                      <span
                        className={`status-pill ${
                          empresa.situacao.toLowerCase() === 'ativa'
                            ? 'status-active'
                            : ''
                        }`}
                      >
                        <span className="status-dot" aria-hidden="true" />
                        {empresa.situacao}
                      </span>
                    )}
                  </div>

                  <dl className="company-details">
                    {empresa.cnpj && (
                      <div>
                        <dt>CNPJ</dt>
                        <dd className="monospace">{empresa.cnpj}</dd>
                      </div>
                    )}
                    {empresa.fantasia && (
                      <div>
                        <dt>Nome fantasia</dt>
                        <dd>{empresa.fantasia}</dd>
                      </div>
                    )}
                    {empresa.municipio && (
                      <div>
                        <dt>Município</dt>
                        <dd>
                          {empresa.municipio}
                          {empresa.uf ? ` / ${empresa.uf}` : ''}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              )}
            </section>

            <div className="card-footnote">
              <span className="info-icon" aria-hidden="true">
                i
              </span>
              <p>
                As informações são fornecidas pela ReceitaWS e podem estar
                sujeitas a atualização.
              </p>
            </div>
          </section>

          <footer className="page-footer">
            <span>Projeto educacional</span>
            <span className="footer-separator" aria-hidden="true">
              ·
            </span>
            <span>Consulta de dados cadastrais</span>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default App
