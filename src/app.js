// src/app.js (Servidor + Rotas)
import express from 'express';
import 'dotenv/config';
import { db } from './db/index.js';
import { consultas, pacientes } from './db/schema.js';
import { eq } from 'drizzle-orm';
import cors from 'cors'
import { corsOptions } from './config/cors.js';
import { helmetMiddleware } from './config/helmet.js';

const PORT = process.env.PORT || 3000
const app = express();
app.use(helmetMiddleware)
app.use(cors(corsOptions))
app.use(express.json());

// Rota GET: Buscar dados do PostgreSQL
app.get('/pacientes', async (req, res) => {
  try {
    const lista = await db.select().from(pacientes);
    res.json(lista);
  } catch (erro) {
    res.status(500).json({ erro: "Erro ao buscar dados do banco." });
  }
});

// Rota POST: Inserir dados no PostgreSQL
app.post('/pacientes', async (req, res) => {
  try {
    const { nome, idade, urgencia } = req.body;

    const novoPaciente = await db.insert(pacientes).values({
      nome,
      idade,
      urgencia
    }).returning(); // Retorna o registro criado com o ID do banco

    res.status(201).json({
      mensagem: "Salvo no banco com sucesso!",
      paciente: novoPaciente[0]
    });
  } catch (erro) {
    res.status(400).json({ erro: "Erro ao salvar no banco de dados." });
  }
});


app.get('/pacientes/:id', async(req,res) => {
  try{
    const {id} = req.params
    const pacientesEncontrados = await db.select()
    .from(pacientes)
    .where(eq(pacientes.id, Number(id)));

    if(pacientesEncontrados.length === 0){
      return res.status(404).json({erro: "Pacientes não encontrado"})
    }

    const historico = await db.select()
    .from(consultas)
    .where(eq(consultas.pacienteId, Number(id)));

    res.json({
      paciente: pacientesEncontrados[0],
      consultas: historico
    });
  }catch(erro){
    res.status(500).json({erro: "Erro ao buscar detalhes do paciente."})
  }
})

app.put('/pacientes/:id', async(req,res)=>{
  try{
    const {id}= req.params
    const {urgencia} = req.body
  
    const pacienteAtualizado = await db.update(pacientes)
    .set({urgencia})
    .where(eq(pacientes.id, Number(id)))
    .returning()

    if(pacienteAtualizado.length === 0){
      return res.status(404).json({erro: "Paciente não encontrado para atualizar"})
    }
    res.json({
      mensagem: "Urgência atualizada com sucesso",
      paciente: pacienteAtualizado[0]
    })
  }catch(erro){
    res.status(400).json({erro: "Erro ao atualizar paciente"})
  }
})

app.delete('/pacientes/:id',async(req, res) => {
  try{
    const {id} = req.params
    const resultado = await db.delete(pacientes)
    .where(eq(pacientes.id , Number(id)))
    .returning()

    if(resultado.length === 0){
      return res.status(404).json({erro: "Paciente não encontrado para deletar"})
    }
    res.json({mensagem: "Paciente removido do banco de dados com sucesso"})
  }catch(erro){
    res.status(400).json({erro: "Erro ao  deletar paciente. Verifique se ele tem consultas"})
  }
})

app.post('/consultas',async(req,res) => {
  try{
    const {descricao,pacienteId} = req.body
    const novaConsulta = await db.insert(consultas).values({
      descricao,
      pacienteId
    }).returning();

    res.status(201).json({
      mensagem: "Consulta registrada com sucesso",
      consulta: novaConsulta[0]
    })
  }catch(erro){
    res.status(400).json({erro: "Erro ao registrar consulta. O pacienteId informado deve existir no banco "})
    
  }
})

app.listen(PORT, () => console.log(`Servidor protegido rodando na porta ${PORT}`))
