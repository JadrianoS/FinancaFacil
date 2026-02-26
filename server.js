import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import fetch from 'node-fetch'

const app = express()
app.use(cors())
app.use(express.json())

app.post('/chat', async (req, res) => {
  try {
    const { message, context } = req.body

    if (!message || typeof message !== 'string') {
      return res.status(400).json({ error: 'Campo "message" é obrigatório.' })
    }

    const apiKey = process.env.OPENAI_API_KEY
    if (!apiKey) {
      return res
        .status(500)
        .json({ error: 'Chave de API não configurada. Defina OPENAI_API_KEY no arquivo .env.' })
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini',
        messages: [
          {
            role: 'system',
            content:
              'Você é um assistente financeiro em português, fala simples, ajuda a registrar gastos, criar metas e explicar relatórios para pessoas iniciantes.',
          },
          ...(Array.isArray(context) ? context : []),
          { role: 'user', content: message },
        ],
      }),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Erro da API de IA:', errorText)
      return res.status(502).json({ error: 'Erro ao falar com a IA.' })
    }

    const data = await response.json()
    const reply = data.choices?.[0]?.message?.content

    return res.json({
      reply:
        reply ??
        'Não consegui gerar uma resposta agora. Tente novamente em alguns instantes ou reformule sua pergunta.',
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ error: 'Erro interno ao processar a mensagem.' })
  }
})

const PORT = process.env.PORT || 4000

app.listen(PORT, () => {
  console.log(`Servidor de IA rodando em http://localhost:${PORT}`)
})

