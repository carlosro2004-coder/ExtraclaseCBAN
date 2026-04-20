import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Preferences } from '@capacitor/preferences';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonLabel,
  IonInput,
  IonButton,
  IonList,
  IonSearchbar
} from '@ionic/angular/standalone';

interface Local {
  id: string;
  descripcion: string;
  recomendacion: string;
}

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonItem,
    IonLabel,
    IonInput,
    IonButton,
    IonList,
    IonSearchbar
  ],
})
export class HomePage implements OnInit {

  form!: FormGroup;

  locales: Local[] = [];
  localesFiltrados: Local[] = [];

  seleccionado: Local | null = null;

  editarHabilitado = false;
  eliminarHabilitado = false;

  constructor(private fb: FormBuilder) {}

  async ngOnInit() {
    this.form = this.fb.group({
      id: ['', Validators.required],
      descripcion: ['', Validators.required],
      recomendacion: ['', Validators.required]
    });

    await this.cargarLocales();
  }

  async cargarLocales() {
    const { value } = await Preferences.get({ key: 'locales' });
    this.locales = value ? JSON.parse(value) : [];
    this.localesFiltrados = [...this.locales];
  }

  async guardarLocales() {
    await Preferences.set({
      key: 'locales',
      value: JSON.stringify(this.locales)
    });
  }

  existeId(id: string): boolean {
    return this.locales.some(local => local.id === id);
  }

  async agregar() {
    if (this.form.invalid) {
      alert('Todos los campos son obligatorios');
      return;
    }

    const nuevo: Local = this.form.value;

    if (this.existeId(nuevo.id)) {
      alert('La llave primaria ya existe');
      return;
    }

    this.locales.push(nuevo);
    await this.guardarLocales();
    this.buscar('');
    this.limpiar();
  }

  seleccionar(local: Local) {
    this.seleccionado = local;
    this.form.patchValue(local);
    this.editarHabilitado = true;
    this.eliminarHabilitado = true;
  }

  async editar() {
    if (!this.seleccionado) return;

    if (this.form.invalid) {
      alert('Todos los campos son obligatorios');
      return;
    }

    const datos: Local = this.form.value;

    const index = this.locales.findIndex(l => l.id === this.seleccionado!.id);

    if (datos.id !== this.seleccionado.id && this.existeId(datos.id)) {
      alert('La nueva llave primaria ya existe');
      return;
    }

    this.locales[index] = datos;
    await this.guardarLocales();
    this.buscar('');
    this.limpiar();
  }

  async eliminar() {
    if (!this.seleccionado) return;

    this.locales = this.locales.filter(l => l.id !== this.seleccionado!.id);
    await this.guardarLocales();
    this.buscar('');
    this.limpiar();
  }

  buscar(event: any) {
    const texto =
      typeof event === 'string'
        ? event.toLowerCase()
        : (event.detail.value || '').toLowerCase();

    this.localesFiltrados = this.locales.filter(local =>
      local.id.toLowerCase().includes(texto) ||
      local.descripcion.toLowerCase().includes(texto) ||
      local.recomendacion.toLowerCase().includes(texto)
    );
  }

  limpiar() {
    this.form.reset();
    this.seleccionado = null;
    this.editarHabilitado = false;
    this.eliminarHabilitado = false;
  }
}