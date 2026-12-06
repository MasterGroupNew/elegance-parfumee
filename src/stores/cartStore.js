import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', {
  state: () => ({
    items: JSON.parse(localStorage.getItem('cart')) || []
  }),

  getters: {
    // Nombre total d'articles
    totalItems: (state) => {
      return state.items.reduce((sum, item) => sum + item.quantity, 0)
    },
    // Prix total
    totalPrice: (state) => {
      return state.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
    }
  },

  actions: {
    // Ajouter au panier
    // Retourne false si le produit est en rupture ou si le stock disponible est déjà dans le panier
    ajouterProduit(product) {
      const id = String(product._id || product.id)
      const existant = this.items.find(i => i.id === id)
      const stock = Number.isFinite(Number(product.quantite)) && product.quantite !== null
        ? Number(product.quantite)
        : null

      if (stock !== null && stock <= 0) return false

      if (existant) {
        if (stock !== null) existant.stock = stock
        if (existant.stock != null && existant.quantity >= existant.stock) return false
        existant.quantity++
      } else {
        this.items.push({
          id,
          name: product.nom,
          price: product.prix,
          image: product.imagePath || '',
          stock,
          quantity: 1
        })
      }
      this.sauvegarder()
      return true
    },

    // Augmenter quantité
    augmenter(id) {
      const item = this.items.find(i => i.id === String(id))
      if (item) {
        if (item.stock != null && item.quantity >= item.stock) return // plafonné au stock
        item.quantity++
        this.sauvegarder()
      }
    },

    // Diminuer quantité
    diminuer(id) {
      const item = this.items.find(i => i.id === String(id))
      if (item) {
        if (item.quantity <= 1) {
          this.supprimer(id)
        } else {
          item.quantity--
          this.sauvegarder()
        }
      }
    },

    // Supprimer un article
    supprimer(id) {
      this.items = this.items.filter(i => i.id !== String(id))
      this.sauvegarder()
    },

    // Sauvegarder dans localStorage
    sauvegarder() {
      localStorage.setItem('cart', JSON.stringify(this.items))
    },
    viderPanier() {
      this.items = []
      this.sauvegarder()
    }
  }
})