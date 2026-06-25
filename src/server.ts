import express from 'express';
import { prisma } from './database.js';

const app = express();
app.use(express.json()); // para o sistema entender os dados que o celular vai enviar

const PORT = 3333;

// --- ROTAS DE TESTE E APOIO ---

// Rota de diagnóstico
app.get('/teste', (req, res) => {
  return res.json({ 
    mensagem: "Servidor do Ponto Seguro está ONLINE!",
    status: "Pronto para a Fase 2"
  });
});

// ROTA PARA CADASTRAR FUNCIONÁRIO (Necessária para você gerar um ID e testar o ponto)
app.post('/funcionarios', async (req, res) => {
  const { nome, cargo } = req.body;
  try {
    const novoFuncionario = await prisma.funcionario.create({
      data: { nome, cargo, cpf }
    });
    return res.status(201).json(novoFuncionario);
  } catch (error) {
    return res.status(400).json({ erro: "Erro ao cadastrar funcionário." });
  }
});


// --- ROTAS PRINCIPAIS ---

// ROTA PARA REGISTRAR PONTO
app.post('/bater-ponto', async (req, res) => {
  const { funcionarioId, deviceId, latitude, longitude } = req.body;

  try {
    // 1. Busca o funcionário no banco
    const funcionario = await prisma.funcionario.findUnique({
      where: { id: funcionarioId }
    });

    if (!funcionario) {
      return res.status(404).json({ erro: "Funcionário não encontrado." });
    }

    // 2. Validação do Dispositivo (Trava de Segurança)
    if (!funcionario.deviceId) {
      // Primeiro acesso: vincula o celular ao funcionário
      await prisma.funcionario.update({
        where: { id: funcionarioId },
        data: { deviceId }
      });
    } else if (funcionario.deviceId !== deviceId) {
      // Celular diferente: bloqueia
      return res.status(403).json({ erro: "Dispositivo não autorizado para este funcionário." });
    }

    // 3. Registra o ponto
    const novoPonto = await prisma.ponto.create({
      data: {
        funcionarioId,
        dispositivoId: deviceId,
        latitude,
        longitude
      }
    });

    return res.status(201).json({ mensagem: "Ponto registrado com sucesso!", ponto: novoPonto });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ erro: "Erro interno ao processar o ponto." });
  }
});

// ROTA PARA LANÇAR DISPENSA
app.post('/dispensa', async (req, res) => {
  const { funcionarioId, motivo } = req.body;

  try {
    const dispensa = await prisma.ocorrencia.create({
      data: {
        funcionarioId,
        tipo: "DISPENSA",
        motivo: motivo || "Impossibilitado de trabalhar por opção da empresa"
      }
    });

    return res.status(201).json(dispensa);
  } catch (error) {
    return res.status(400).json({ erro: "Erro ao lançar dispensa." });
  }
});

// O listen deve ser sempre a última linha para garantir que todas as rotas acima existam
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});