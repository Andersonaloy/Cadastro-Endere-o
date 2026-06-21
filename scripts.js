// Seleção dos elementos do DOM
const form = document.getElementById('address-form');
const cepInput = document.getElementById('cep');
const fields = ['logradouro', 'bairro', 'localidade', 'uf', 'numero'];

// 1. RESTAURAR DADOS AO CARREGAR A PÁGINA
document.addEventListener('DOMContentLoaded', () => {
    // Restaura o CEP se tiver
    if (localStorage.getItem('cep')) {
        cepInput.value = localStorage.getItem('cep');
    }
    
    // Restaura os demais campos
    fields.forEach(fieldId => {
        const value = localStorage.getItem(fieldId);
        if (value) {
            document.getElementById(fieldId).value = value;
        }
    });
});

// 2. SALVAR DADOS AUTOMATICAMENTE (Web Storage)
// Percebe qualquer mudança nos inputs do formulário para salvar o estado atual
form.addEventListener('input', (event) => {
    const target = event.target;
    if (target.id) {
        localStorage.setItem(target.id, target.value);
    }
});

// 3. CONSULTA VIA CEP (Fetch API)
cepInput.addEventListener('blur', async () => {
    // Remove caracteres não numéricos do CEP
    const cep = cepInput.value.replace(/\D/g, '');
    const errorSpan = document.getElementById('cep-error');
    errorSpan.textContent = ''; // Limpa erros anteriores

    // Valida o formato básico do CEP (deve ter 8 dígitos)
    if (cep.length !== 8) {
        if (cep.length > 0) errorSpan.textContent = "CEP inválido. Deve conter 8 dígitos.";
        return;
    }

    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        
        if (!response.ok) throw new Error('Erro na requisição da API.');

        const data = await response.json();

        if (data.erro) {
            errorSpan.textContent = "CEP não encontrado.";
            limparCamposEndereco();
            return;
        }

        // Preenche os campos com os dados retornados
        preencherCampos(data);

    } catch (error) {
        console.error('Erro ao buscar o CEP:', error);
        errorSpan.textContent = "Erro ao conectar ao serviço de CEP.";
    }
});

// Funções Auxiliares
function preencherCampos(data) {
    // Mapeamento dos IDs do nosso HTML para as chaves de resposta do ViaCEP
    const mapaCampos = {
        logradouro: data.logradouro,
        bairro: data.bairro,
        localidade: data.localidade,
        uf: data.uf
    };

    Object.keys(mapaCampos).forEach(id => {
        const input = document.getElementById(id);
        input.value = mapaCampos[id] || '';
        // Salva os dados preenchidos automaticamente no localStorage
        localStorage.setItem(id, input.value);
    });

    // Foca automaticamente no campo "Número" para melhorar a UX
    document.getElementById('numero').focus();
}

function limparCamposEndereco() {
    fields.forEach(id => {
        if (id !== 'numero') { // Preserva o número digitado se houver
            document.getElementById(id).value = '';
            localStorage.removeItem(id);
        }
    });
}

// Limpa o Storage apenas quando o formulário for enviado com sucesso
form.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Cadastro salvo com sucesso! (Dados do LocalStorage limpos)');
    localStorage.clear();
    form.reset();
});