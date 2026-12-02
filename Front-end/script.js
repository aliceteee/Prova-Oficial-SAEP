const API = 'http://localhost:3000';
const $ = id => document.getElementById(id);
const pages = ['home', 'tutores', 'pets', 'agendamentos'];
const editing = {};
const titles = { tutores: 'Cadastro de tutor', pets: 'Cadastro de pet', agendamentos: 'Novo agendamento' };
let timer;
function message(text, error = false, id = 'msg') {
    $(id).textContent = text;
    $(id).classList.toggle('error', error);
}
function logout(text = '') {
    sessionStorage.clear();
    clearTimeout(timer);
    $('app').hidden = true;
    $('loginPage').hidden = false;
    $('loginForm').reset();
    message(text, !!text, 'loginMsg');
}
function session() {
    try {
        const token = sessionStorage.getItem('token');
        const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const remaining = JSON.parse(atob(part)).exp * 1000 - Date.now();
        if (remaining <= 0) throw Error();
        clearTimeout(timer);
        timer = setTimeout(() => logout('Sessão expirada. Entre novamente.'), remaining);
        $('nome').textContent = sessionStorage.getItem('nome');
        $('loginPage').hidden = true;
        $('app').hidden = false;
        openPage('home');
    } catch { logout(); }
}
async function request(path, method = 'GET', data) {
    const headers = { 'Content-Type': 'application/json' };
    const token = sessionStorage.getItem('token');
    if (token) headers.Authorization = `Bearer ${token}`;
    let response;
    try { response = await fetch(API + path, { method, headers, body: data === undefined ? undefined : JSON.stringify(data) }); }
    catch { throw Error('Não foi possível conectar ao servidor. Confira se o backend está rodando.'); }
    const result = response.status === 204 ? null : await response.json();
    if (response.status === 401 && path !== '/funcionarios/login') logout('Sessão inválida ou expirada. Entre novamente.');
    if (!response.ok) throw Error(result?.message || 'Não foi possível realizar a operação.');
    return result;
}
$('loginForm').onsubmit = async e => {
    e.preventDefault();
    try {
        const result = await request('/funcionarios/login', 'POST', Object.fromEntries(new FormData(e.target)));
        sessionStorage.setItem('token', result.token);
        sessionStorage.setItem('nome', result.nome);
        session();
    } catch (err) { message(err.message, true, 'loginMsg'); }
};
$('logout').onclick = () => { if (confirm('Deseja sair do sistema?')) logout(); };
function reset(type) {
    const form = $(type + 'Form');
    delete editing[type];
    form.reset();
    form.querySelector('h2').textContent = titles[type];
    if (type === 'agendamentos') form.elements.petId.disabled = false;
}
async function options(type) {
    if (type === 'home' || type === 'tutores') return;
    const isPet = type === 'pets';
    const list = await request(isPet ? '/tutores/listar' : '/pets/listar');
    const select = $(type + 'Form').elements[isPet ? 'tutorId' : 'petId'];
    select.replaceChildren(new Option('Selecione...', ''));
    list.forEach(item => select.add(new Option(isPet ? item.nome : `${item.nome} — ${item.tutor?.nome || ''}`, item.id)));
}
async function openPage(type) {
    pages.forEach(p => $(p).hidden = p !== type);
    message('');
    if (type === 'home') return;
    reset(type);
    try { await options(type); await load(type); } catch (err) { message(err.message, true); }
}
document.querySelectorAll('[data-page]').forEach(b => b.onclick = () => openPage(b.dataset.page));
document.querySelectorAll('[data-reset]').forEach(b => b.onclick = () => reset(b.dataset.reset));
function cell(row, values) {
    const td = row.insertCell();
    (Array.isArray(values) ? values : [values]).forEach(value => {
        const span = document.createElement('span'); span.textContent = value ?? ''; td.append(span);
    });
    return td;
}
function dateLocal(value) {
    const d = new Date(value);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
async function load(type, search) {
    const list = await request(`/${type}/${search === undefined ? 'listar' : 'pesquisar?nome=' + encodeURIComponent(search)}`);
    const body = $(type + 'Rows'); body.replaceChildren();
    if (!list.length) { const td = body.insertRow().insertCell(); td.colSpan = 6; td.textContent = 'Nenhum registro encontrado.'; }
    list.forEach(item => {
        const row = body.insertRow();
        if (type === 'tutores') [item.nome, item.cpf, item.telefone, item.email].forEach(v => cell(row, v));
        if (type === 'pets') [item.nome, item.especie, item.raca, item.idade, item.tutor?.nome].forEach(v => cell(row, v));
        if (type === 'agendamentos') {
            const pet = item.pet, tutor = pet.tutor;
            cell(row, new Date(item.data).toLocaleString('pt-BR'));
            cell(row, [pet.nome, `Espécie: ${pet.especie}`, `Raça: ${pet.raca}`, `Idade: ${pet.idade}`, `ID: ${pet.id}`]);
            cell(row, [tutor.nome, `CPF: ${tutor.cpf}`, `Telefone: ${tutor.telefone}`, `E-mail: ${tutor.email}`, `ID: ${tutor.id}`]);
            cell(row, item.funcionario.nome);
        }
        const actions = row.insertCell();
        const edit = document.createElement('button'); edit.textContent = 'Editar'; edit.onclick = () => editItem(type, item.id); actions.append(edit);
        const del = document.createElement('button'); del.textContent = 'Excluir'; del.className = 'secondary'; del.onclick = async () => {
            if (!confirm('Deseja excluir este registro?')) return;
            try { await request(`/${type}/excluir/${item.id}`, 'DELETE'); reset(type); await load(type); message('Registro excluído.'); } catch (err) { message(err.message, true); }
        }; actions.append(del);
    });
}
async function editItem(type, id) {
    try {
        const item = await request(`/${type}/buscar/${id}`);
        const form = $(type + 'Form');
        editing[type] = id;
        for (const field of form.elements) if (field.name && item[field.name] !== undefined) field.value = field.name === 'data' ? dateLocal(item.data) : item[field.name];
        if (type === 'agendamentos') form.elements.petId.disabled = true;
        form.querySelector('h2').textContent = 'Editar registro';
        form.scrollIntoView({ behavior: 'smooth' });
    } catch (err) { message(err.message, true); }
}
for (const type of pages.slice(1)) $(type + 'Form').onsubmit = async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (type === 'pets') { data.idade = Number(data.idade); data.tutorId = Number(data.tutorId); }
    if (type === 'agendamentos') { data.data = new Date(data.data).toISOString(); if (data.petId) data.petId = Number(data.petId); }
    if (type === 'tutores') { data.cpf = data.cpf.replace(/\D/g, ''); if (data.cpf.length !== 11) return message('Informe os 11 dígitos do CPF.', true); }
    const id = editing[type];
    const button = e.target.querySelector('button'); button.disabled = true;
    try { await request(`/${type}/${id ? 'atualizar/' + id : 'cadastrar'}`, id ? 'PUT' : 'POST', data); reset(type); await load(type); message('Registro salvo com sucesso!'); }
    catch (err) { message(err.message, true); }
    finally { button.disabled = false; }
};
$('search').onsubmit = async e => { e.preventDefault(); try { await load('tutores', e.target.elements.nome.value); message('Pesquisa concluída.'); } catch (err) { message(err.message, true); } };
$('clearSearch').onclick = async () => { $('search').reset(); try { await load('tutores'); message(''); } catch (err) { message(err.message, true); } };
session();
