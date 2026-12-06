<template>
  <div>
    <!-- Hero -->
    <section class="text-white py-16"
      :style="{ background: `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${heroImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }">
      <div class="container mx-auto px-4 text-center">
        <h1 class="text-4xl md:text-5xl font-bold mb-4">{{ titre }}</h1>
        <p class="text-xl">{{ description }}</p>
      </div>
    </section>

    <!-- Produits -->
    <section class="py-16 bg-gray-50">
      <div class="container mx-auto px-4">

        <!-- Chargement -->
        <div v-if="chargement" class="text-center py-8">
          <Loader class="w-10 h-10 animate-spin text-purple-600 mx-auto mb-3" />
          <p class="text-gray-600">Chargement des produits...</p>
        </div>

        <!-- Aucun produit -->
        <div v-else-if="produits.length === 0" class="text-center py-8">
          <PackageOpen class="w-16 h-16 text-gray-300 mx-auto mb-3" />
          <p class="text-gray-500">Aucun produit disponible dans cette catégorie</p>
        </div>

        <!-- Liste produits -->
        <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 md:gap-6">
          <ProductCard
            v-for="product in produits"
            :key="product._id"
            :product="product"
            @ajouter-panier="ajouterAuPanier"
            @voir-details="voirDetails"
          />
        </div>

      </div>
    </section>

    <!-- Modal Détails Produit -->
    <div
      v-if="produitSelectionne"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4"
      style="z-index: 9999;"
      @click.self="fermerModal"
    >
      <div class="bg-white rounded-lg shadow-xl max-w-4xl w-full overflow-auto max-h-[90vh]">

        <!-- Header modal -->
        <div class="flex justify-between items-center p-6 border-b sticky top-0 bg-white">
          <h3 class="text-2xl font-bold text-gray-800">Détails du produit</h3>
          <button @click="fermerModal" class="text-gray-500 hover:text-gray-700" type="button">
            <X class="w-6 h-6" />
          </button>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
          <img
            :src="produitSelectionne.imagePath || '/placeholder.svg'"
            :alt="produitSelectionne.nom"
            class="w-full h-80 object-cover rounded-lg shadow-md"
          >
          <div>
            <h2 class="text-3xl font-bold text-gray-800 mb-2">{{ produitSelectionne.nom }}</h2>
            <p class="text-purple-600 font-medium mb-4 flex items-center gap-1">
              <Tag class="w-4 h-4" />
              {{ produitSelectionne.categorie?.nom || 'Non catégorisé' }}
            </p>
            <p class="text-3xl font-bold text-gray-800 mb-6">
              {{ produitSelectionne.prix.toLocaleString('fr-FR') }} FCFA
            </p>
            <p class="text-gray-600 leading-relaxed mb-6">
              {{ produitSelectionne.description || 'Une fragrance exceptionnelle qui révèle votre personnalité unique.' }}
            </p>
            <div class="flex gap-3">
              <button
                @click="ajouterAuPanierEtFermer"
                :disabled="produitEnRupture"
                class="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 px-6 rounded-lg font-medium transition flex items-center justify-center gap-2 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
                type="button"
              >
                <ShoppingCart class="w-5 h-5" />{{ produitEnRupture ? 'Rupture de stock' : 'Ajouter au panier' }}
              </button>
              <button
                @click="fermerModal"
                class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 px-6 rounded-lg font-medium transition"
                type="button"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>

  </div>
</template>

<script>
import ProductCard from './ProductCard.vue'
import { useCartStore } from '../stores/cartStore'
import { Loader, PackageOpen, X, Tag, ShoppingCart } from 'lucide-vue-next'

export default {
  name: 'ProductsPage',
  components: { ProductCard, Loader, PackageOpen, X, Tag, ShoppingCart },
  props: {
    titre: String,
    description: String,
    heroImage: String,
    genre: String
  },
  data() {
    return {
      produits: [],
      chargement: true,
      produitSelectionne: null
    }
  },
  async mounted() {
    await this.chargerProduits()
  },
  computed: {
    produitEnRupture() {
      const q = this.produitSelectionne?.quantite
      return q !== undefined && q !== null && Number(q) <= 0
    }
  },
  methods: {
    async chargerProduits() {
      try {
        let url = 'https://luxeparfum-backend.onrender.com/api/products/get_product'
        if (this.genre) {
          url = `https://luxeparfum-backend.onrender.com/api/products/genre/${this.genre}`
        }

        const response = await fetch(url)
        const data = await response.json()

        if (Array.isArray(data)) {
          this.produits = data
        } else if (data.products) {
          this.produits = data.products
        } else if (data.data) {
          this.produits = data.data
        } else {
          this.produits = []
        }

      } catch (error) {
        console.error('Erreur:', error)
        this.produits = []
      } finally {
        this.chargement = false
      }
    },

    ajouterAuPanier(product) {
      const cartStore = useCartStore()
      if (!cartStore.ajouterProduit(product)) {
        alert(`Stock maximum atteint pour « ${product.nom} ».`)
      }
    },

    voirDetails(product) {
      this.produitSelectionne = product
    },

    fermerModal() {
      this.produitSelectionne = null
    },

    ajouterAuPanierEtFermer() {
      if (this.produitSelectionne) {
        this.ajouterAuPanier(this.produitSelectionne)
        this.fermerModal()
      }
    }
  }
}
</script>
