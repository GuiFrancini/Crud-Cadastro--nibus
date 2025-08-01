// secçõa de importação
import React, { useState, useEffect } from 'react';
import { CSVLink } from 'react-csv';
import jsPDF from 'jspdf';
import "jspdf-autotable";
import api from './services/api';
import './App.css';

function App() {
  const [onibusLista, setOnibusLista] = useState([]);
  const estadoInicialOnibus = {
    marcaCarroceria: '',
    modeloCarroceria: '',
    marcaChassi: '',
    modeloChassi: '',
    anoFabricacao: '',
    prefixo: '',
    numeroAssentos: '',
    numeroPortas: '3',
    tipo: '', // intermunicipal, municipal, seletivo
    placa: '', // 1 a 8 //default para 1
    pisoBaixo: false,
    portasEsquerda: false,
  };


  // Estado para o formulário de um novo ônibus
  const [novoOnibus, setNovoOnibus] = useState(estadoInicialOnibus);
  // Estado para controlar o ônibus que está sendo editado
  const [editarOnibus, setEditarOnibus] = useState(null);

  // READ: Carregar ônibus da API ao montar o componente
  useEffect(() => {
    api.get('/onibus') // Endpoint alterado para /onibus
      .then(response => {
        setOnibusLista(response.data);
      })
      .catch(error => console.error("Houve um erro ao buscar os ônibus:", error));
  }, []);

  // Handler para mudanças nos inputs do formulário (adaptado para checkboxes)
  const update = (event) => {
    const { name, value, type, checked } = event.target;
    const valor = type === 'checkbox' ? checked : value; // Usa 'checked' para checkboxes

    if (editarOnibus) {
      setEditarOnibus({ ...editarOnibus, [name]: valor });
    } else {
      setNovoOnibus({ ...novoOnibus, [name]: valor });
    }
  };

  // CREATE: Adicionar um novo ônibus
  const create = (event) => {
    event.preventDefault();
    api.post('/onibus', novoOnibus) // Endpoint alterado
      .then(response => {
        setOnibusLista([...onibusLista, response.data]);
        setNovoOnibus(estadoInicialOnibus); // Limpa o formulário
      })
      .catch(error => console.error("Houve um erro ao adicionar o ônibus:", error));
  };

  // Prepara o modo de edição
  const edicao = (onibus) => {
    setEditarOnibus(onibus);
  };

  // UPDATE: Salvar as alterações do ônibus
  const updateSave = (event) => {
    event.preventDefault();
    if (!editarOnibus) return;

    api.put(`/onibus/${editarOnibus.id}`, editarOnibus) // Endpoint alterado
      .then(response => {
        setOnibusLista(onibusLista.map(bus => (bus.id === editarOnibus.id ? response.data : bus)));
        setEditarOnibus(null); // Sai do modo de edição
      })
      .catch(error => console.error("Houve um erro ao atualizar o ônibus:", error));
  };

  // DELETE: Excluir um ônibus
  const excluir = (id) => {
    api.delete(`/onibus/${id}`) // Endpoint alterado
      .then(() => {
        setOnibusLista(onibusLista.filter(bus => bus.id !== id));
      })
      .catch(error => console.error("Houve um erro ao deletar o ônibus:", error));
  };

  // Cabeçalhos para exportação CSV
  const headers = [
    { label: "Marca Carroceria", key: "marcaCarroceria" },
    { label: "Modelo Carroceria", key: "modeloCarroceria" },
    { label: "Marca Chassi", key: "marcaChassi" },
    { label: "Modelo Chassi", key: "modeloChassi" },
    { label: "Ano Fab", key: "anoFabricacao" },
    { label: "Prefixo", key: "prefixo" },
    { label: "Assentos", key: "numeroAssentos" },
    { label: "Portas", key: "numeroPortas" },
    { label: "Tipo", key: "tipo" },
    { label: "Placa", key: "placa" },
    { label: "Piso Baixo", key: "pisoBaixo" },
    { label: "Portas Esquerda", key: "portasEsquerda" },
  ];

  // Função para exportar os dados para PDF
  const exportarPDF = () => {
    const doc = new jsPDF();
    doc.text("Lista de Ônibus", 14, 16);
    doc.setFontSize(10);
    doc.text("Exportado em: " + new Date().toLocaleString(), 130, 15);
    doc.text("Gerado OneBus Lite by GuiFrancini", 130, 280);
    doc.setFontSize(12);
    doc.autoTable({
      head: [['Marca Carroceria', 'Modelo Carroceria','Marca Chassi','Modelo Chassi','Ano Fab','Prefixo', 'Assentos','Portas','Tipo','Piso Baixo', ' Portas Esquerda']],
      body: onibusLista.map(onibus => [
        onibus.marcaCarroceria,
        onibus.modeloCarroceria,
        onibus.marcaChassi,
        onibus.modeloChassi,
        onibus.anoFabricacao,
        onibus.prefixo,
        onibus.numeroAssentos,
        onibus.numeroPortas,
        onibus.tipo,
        onibus.pisoBaixo ? 'Sim' : 'Não', // Formatação para booleanos // Formatação para booleanos
      ]),
      startY: 20,
    });
    doc.save("lista_de_onibus.pdf");
  };

  // Formulário para adicionar ou editar ônibus
  const renderForm = () => {
    const isEditing = !!editarOnibus;
    const onibus = isEditing ? editarOnibus : novoOnibus;
    const handleSubmit = isEditing ? updateSave : create;
    const buttonText = isEditing ? "Salvar Alterações" : "Adicionar Ônibus";

    return (
      <form onSubmit={handleSubmit} className="onibus-form">
        <input type="text" name="marcaCarroceria" value={onibus.marcaCarroceria} onChange={update} placeholder="Marca da Carroceria" required />
        <input type="text" name="modeloCarroceria" value={onibus.modeloCarroceria} onChange={update} placeholder="Modelo da Carroceria" required />
         <input type="text" name="marcaChassi" value={onibus.marcaChassi} onChange={update} placeholder="Marca do Chassi" required />
        <input type="text" name="modeloChassi" value={onibus.modeloChassi} onChange={update} placeholder="Modelo do Chassi" required />
        <input type="text" name="anoFabricacao" value={onibus.anoFabricacao} onChange={update} placeholder="Ano de Fabricação" required />
        <input type="text" name="prefixo" value={onibus.prefixo} onChange={update} placeholder="Prefixo" required />
        <input type="text" name="numeroAssentos" value={onibus.numeroAssentos} onChange={update} placeholder="Número de Assentos" required />
       
        <select name="numeroPortas" value={onibus.numeroPortas} onChange={update} required>
          <option value="">Numero de Portas</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5</option>
          <option value="6">6</option>
          <option value="7">7</option>
          <option value="8">8</option>
          <option value="9">9</option>
          <option value="10">10</option>
        </select>
        

        <select name="tipo" value={onibus.tipo} onChange={update} required>
          <option value="">Selecione o tipo</option>
          <option value="intermunicipal">Intermunicipal</option>
          <option value="municipal">Municipal</option>
          <option value="seletivo">Seletivo</option>
        </select>

       

        <input type="text" name="placa" value={onibus.placa} onChange={update} placeholder="Placa" required />

        <div className="checkbox-container">
          <label>
            <input type="checkbox" name="pisoBaixo" checked={onibus.pisoBaixo} onChange={update} />
            Piso Baixo
          </label>
          <label>
            <input type="checkbox" name="portasEsquerda" checked={onibus.portasEsquerda} onChange={update} />
            Portas à Esquerda
          </label>
        </div>

        <button type="submit">{buttonText}</button>
        {isEditing && <button type="button" onClick={() => setEditarOnibus(null)}>Cancelar Edição</button>}
      </form>
    );
  };

  return (
    <div className="App">
      <h1>Cadastro de Ônibus</h1>

      <h2>{editarOnibus ? "Editar Ônibus" : "Adicionar Novo Ônibus"}</h2>
      {renderForm()}

      <h2>Lista de Ônibus</h2>

      <div className="export-buttons">
        {Array.isArray(onibusLista) && onibusLista.length > 0 ? (
          <CSVLink
            data={onibusLista}
            headers={headers}
            filename={"lista_de_onibus.csv"}
            className="export-btn excel"
            separator={";"}
          >
            Exportar para Excel
          </CSVLink>
        ) : null}

        <button onClick={exportarPDF} 
        className="export-btn pdf">
          Exportar para PDF
        </button>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th>Ações</th>
              <th>Marca Carroceria</th>           
              <th>Modelo Carroceria</th>
              <th>Marca Chassi</th>
              <th>ModeloChassi</th>
              <th>Ano Fab</th>
              <th>Prefixo</th>
              <th>Número Assentos</th>
              <th>Número Portas</th>
              <th>Tipo</th>
              <th>Placa</th>
              <th>Piso Baixo</th>
              <th>Portas à Esq.</th>
             
            </tr>
          </thead>
          <tbody>
            {Array.isArray(onibusLista) && onibusLista.map(bus => (
              <tr key={bus.id}>
                <td>
                  <button className="edit" onClick={() => edicao(bus)}>Editar</button>
                  <button className="delete" onClick={() => excluir(bus.id)}>Excluir</button>
                </td>
                <td>{bus.marcaCarroceria}</td>
                <td>{bus.modeloCarroceria}</td>
                <td>{bus.marcaChassi}</td>
                <td>{bus.modeloChassi}</td>
                <td>{bus.anoFabricacao}</td>
                <td>{bus.prefixo}</td>
                <td>{bus.numeroAssentos}</td>
                <td>{bus.numeroPortas}</td>
                <td>{bus.tipo}</td>
                <td>{bus.placa}</td>
                <td>{bus.pisoBaixo ? 'Sim' : 'Não'}</td>
                <td>{bus.portasEsquerda ? 'Sim' : 'Não'}</td>
                
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;









