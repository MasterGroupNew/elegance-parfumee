<template>
  <div v-if="pubActive" class="relative overflow-hidden" :style="{ backgroundColor: pubActive.couleurFond }">

    <!-- Bandeau défilant -->
    <div class="py-2 px-4 flex items-center">

      <!-- Texte défilant -->
      <component
        :is="pubActive.lien ? 'a' : 'div'"
        :href="pubActive.lien || undefined"
        :target="pubActive.lien ? '_blank' : undefined"
        rel="noopener noreferrer"
        class="flex-1 overflow-hidden block"
      >
        <div class="bandeau-scroll flex items-center gap-16 whitespace-nowrap">
          <span v-for="n in 4" :key="n" :style="{ color: pubActive.couleurTexte }"
            class="text-sm font-medium inline-flex items-center gap-2">
            <Megaphone class="w-4 h-4 flex-shrink-0" />
            {{ pubActive.texte }}
          </span>
        </div>
      </component>

      <!-- Bouton fermer -->
      <button @click="fermer" class="ml-4 flex-shrink-0 opacity-70 hover:opacity-100 transition"
        :style="{ color: pubActive.couleurTexte }">
        <X class="w-4 h-4" />
      </button>
    </div>

  </div>
</template>

<script>
import { Megaphone, X } from 'lucide-vue-next'

export default {
  name: 'BandeauPub',
  components: { Megaphone, X },
  data() {
    return {
      pubActive: null,
      fermé: false
    }
  },
  async mounted() {
    await this.chargerPub()
  },
  methods: {
    async chargerPub() {
      try {
        // Le serveur ne renvoie que les pubs actives et dans leur période de dates
        const response = await fetch(
          'https://luxeparfum-backend.onrender.com/api/publicites/active'
        )
        if (response.ok) {
          const liste = await response.json()
          this.pubActive = Array.isArray(liste) && liste.length ? liste[0] : null
        }
      } catch (error) {
        // Silencieux → adblocker ou endpoint pas encore créé
        this.pubActive = null
      }
    },

    fermer() {
      this.pubActive = null
    }
  }
}
</script>

<style scoped>
.bandeau-scroll {
  animation: scroll-infini 20s linear infinite;
  display: inline-flex;
}

.bandeau-scroll:hover {
  animation-play-state: paused;
}

@keyframes scroll-infini {
  0% {
    transform: translateX(0);
  }

  100% {
    transform: translateX(-50%);
  }
}
</style>
