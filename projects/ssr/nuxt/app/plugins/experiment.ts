import type {
  LocalEvaluationClient,
  RemoteEvaluationClient,
  Variant
} from "@amplitude/experiment-node-server";
import {Experiment, Source} from "@amplitude/experiment-js-client";
import type {Exposure} from "@amplitude/experiment-js-client";

// TODO Customize key used to reference ID in cookie.
const ID_COOKIE_KEY = 'ID_COOKIE_KEY'

// TODO Update server and client deployment key.
const SERVER_DEPLOYMENT_KEY = 'SERVER_DEPLOYMENT_KEY'
const CLIENT_DEPLOYMENT_KEY = 'CLIENT_DEPLOYMENT_KEY'
const LOCAL_EVALUATION = true

let experimentLocal: LocalEvaluationClient
let experimentRemote: RemoteEvaluationClient

export default defineNuxtPlugin(async () => {
  // Variants evaluated on the server are stored in nuxt state, which is
  // serialized into the page payload and restored on the client side.
  const variants = useState<Record<string, Variant>>('experiment-variants', () => ({}))
  // The device id is stored in a cookie so that the same user is evaluated on
  // subsequent requests.
  const deviceId = useCookie<string | null>(ID_COOKIE_KEY)

  /*
   * Server-side
   */
  if (import.meta.server) {
    // The server SDK is imported dynamically so that it is only bundled on the server.
    const { Experiment: ExperimentServer } = await import("@amplitude/experiment-node-server")

    // Chose which evaluation mode to use. You may remove the other.
    if (!experimentLocal && LOCAL_EVALUATION) {
      experimentLocal = ExperimentServer.initializeLocal(SERVER_DEPLOYMENT_KEY, {debug: true})
      await experimentLocal.start()
    }
    if (!experimentRemote && !LOCAL_EVALUATION) {
      experimentRemote = ExperimentServer.initializeRemote(SERVER_DEPLOYMENT_KEY, {debug: true})
    }

    // Parse device id from cookie, or generate and set the cookie if it is not set.
    if (!deviceId.value) {
      deviceId.value = randomString(32)
    }
    // Evaluate the user.
    const user = { device_id: deviceId.value }
    if (LOCAL_EVALUATION) {
      variants.value = await experimentLocal.evaluate(user)
    } else {
      variants.value = await experimentRemote.fetch(user)
    }
  }

  /*
   * Client-side
   *
   * Variants are accessed from the nuxt state set on the server.
   */

  // Initialize the experiment client and provide it to be used in components.
  const experiment = Experiment.initialize(CLIENT_DEPLOYMENT_KEY, {
    initialVariants: variants.value,
    source: Source.InitialVariants,
    exposureTrackingProvider: {
      track(exposure: Exposure)  {
        // TODO Track exposure, but only on client-side.
        if (import.meta.client) {
          console.log('Exposure:', exposure)
        }
      }
    }
  })
  // Client side experiment SDK can be accessed via useNuxtApp().$experiment
  // See: ../components/Experiment.vue
  return {
    provide: {
      experiment
    }
  }
})

const randomString = (length: number): string => {
  let result = '';
  const characters =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const charactersLength = characters.length;
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * charactersLength));
  }
  return result;
};
