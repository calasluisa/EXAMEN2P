import { LitElement, html, unsafeCSS } from "lit";

export class ProductoCar extends LitElement {
  static styles = [
    unsafeCSS`
      @import url("https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css");
      :host {
        display: block;
      }
    `,
  ];

  static properties = {
    productos: { type: Array },
    nombreInput: { type: String },
    precioInput: { type: String },
    errorNombre: { type: String },
    errorPrecio: { type: String },
  };

  constructor() {
    super();
    this._resetState();
  }

  _resetState() {
    this.productos = [];
    this.nombreInput = "";
    this.precioInput = "";
    this.errorNombre = "";
    this.errorPrecio = "";
  }

  _soloLetras(valor) {
    return /^[a-zA-ZáéíóúñÁÉÍÓÚÑ\s]*$/.test(valor);
  }

  _soloNumerosPunto(valor) {
    return /^[0-9.]*$/.test(valor);
  }

  _validarNombre(valor) {
    if (!this._soloLetras(valor)) {
      this.errorNombre = "Solo se permiten letras";
      return false;
    }
    this.errorNombre = "";
    return true;
  }

  _validarPrecio(valor) {
    if (!this._soloNumerosPunto(valor)) {
      this.errorPrecio = "Solo se permiten números";
      return false;
    }
    this.errorPrecio = "";
    return true;
  }

  _onNombreInput(e) {
    this.nombreInput = e.target.value;
    this._validarNombre(this.nombreInput);
  }

  _onPrecioInput(e) {
    this.precioInput = e.target.value;
    this._validarPrecio(this.precioInput);
  }

  _puedeAgregar() {
    const nombreOk = this._validarNombre(this.nombreInput);
    const precioOk = this._validarPrecio(this.precioInput);

    const nombre = this.nombreInput.trim();
    const precio = Number.parseFloat(this.precioInput);

    return nombreOk && precioOk && nombre.length > 0 && Number.isFinite(precio) && precio > 0;
  }

  agregarProducto() {
    if (!this._puedeAgregar()) return;

    const nuevo = {
      id: crypto?.randomUUID?.() ?? String(Date.now()),
      nombre: this.nombreInput.trim(),
      precio: Number.parseFloat(this.precioInput),
      cantidad: 1,
    };

    this.productos = [...this.productos, nuevo];
    this.nombreInput = "";
    this.precioInput = "";
    this.errorNombre = "";
    this.errorPrecio = "";
  }

  _actualizarCantidad(id, delta) {
    this.productos = this.productos.map((p) => {
      if (p.id !== id) return p;
      const nueva = Math.max(1, p.cantidad + delta);
      return { ...p, cantidad: nueva };
    });
  }

  aumentar(id) {
    this._actualizarCantidad(id, +1);
  }

  disminuir(id) {
    this._actualizarCantidad(id, -1);
  }

  eliminarProducto(id) {
    this.productos = this.productos.filter((p) => p.id !== id);
  }

  calcularTotal(producto) {
    return producto.precio * producto.cantidad;
  }

  _renderProducto(producto) {
    return html`
      <div class="col-12">
        <div class="card">
          <div class="card-body">
            <h5 class="card-title">${producto.nombre}</h5>
            <p class="card-text">
              Precio unitario: <strong>$${producto.precio.toFixed(2)}</strong>
            </p>

            <div class="d-flex align-items-center gap-2 mb-3">
              <button
                class="btn btn-sm btn-outline-danger"
                @click=${() => this.disminuir(producto.id)}
                aria-label="Disminuir cantidad"
              >
                -
              </button>

              <span class="badge bg-secondary px-3 py-2">
                Cantidad: ${producto.cantidad}
              </span>

              <button
                class="btn btn-sm btn-outline-success"
                @click=${() => this.aumentar(producto.id)}
                aria-label="Aumentar cantidad"
              >
                +
              </button>

              <button
                class="btn btn-sm btn-outline-danger ms-auto"
                @click=${() => this.eliminarProducto(producto.id)}
              >
                Eliminar
              </button>
            </div>

            <div class="alert alert-success mb-0">
              <strong>Total: $${this.calcularTotal(producto).toFixed(2)}</strong>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  render() {
    const sinProductos = this.productos.length === 0;

    return html`
      <div class="container mt-5">
        <div class="row">
          <div class="col-md-8 mx-auto">
            <h1 class="mb-4">Carrito de Productos</h1>

            <div class="card p-4 mb-4">
              <h5 class="card-title">Agregar Producto</h5>

              <div class="row g-3">
                <div class="col-md-6">
                  <input
                    type="text"
                    class="form-control ${this.errorNombre ? "is-invalid" : ""}"
                    placeholder="Nombre del producto"
                    .value=${this.nombreInput}
                    @input=${this._onNombreInput}
                  />
                  ${this.errorNombre
                    ? html`<div class="invalid-feedback d-block">${this.errorNombre}</div>`
                    : ""}
                </div>

                <div class="col-md-6">
                  <input
                    type="text"
                    class="form-control ${this.errorPrecio ? "is-invalid" : ""}"
                    placeholder="Precio Unitario"
                    .value=${this.precioInput}
                    @input=${this._onPrecioInput}
                  />
                  ${this.errorPrecio
                    ? html`<div class="invalid-feedback d-block">${this.errorPrecio}</div>`
                    : ""}
                </div>

                <div class="col-12">
                  <button class="btn btn-primary w-100" @click=${this.agregarProducto}>
                    Agregar
                  </button>
                </div>
              </div>
            </div>

            ${sinProductos
              ? html`<p class="alert alert-info">No hay productos agregados</p>`
              : html`<div class="row g-3">${this.productos.map((p) => this._renderProducto(p))}</div>`}
          </div>
        </div>
      </div>
    `;
  }
}

customElements.define("producto-car", ProductoCar);
