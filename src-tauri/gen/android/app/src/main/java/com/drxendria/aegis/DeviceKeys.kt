package com.drxendria.aegis

import android.app.Activity
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import androidx.biometric.BiometricPrompt
import androidx.core.content.ContextCompat
import androidx.fragment.app.FragmentActivity
import app.tauri.annotation.Command
import app.tauri.annotation.InvokeArg
import app.tauri.annotation.TauriPlugin
import app.tauri.plugin.Invoke
import app.tauri.plugin.JSObject
import app.tauri.plugin.Plugin
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

@InvokeArg
class DeviceKeyArgs {
    lateinit var key: String
    var value: String? = null
}

@TauriPlugin
class DeviceKeys(private val owner: Activity) : Plugin(owner) {
    private val prefs = owner.getSharedPreferences("device-keys", Activity.MODE_PRIVATE)
    private fun store() = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }

    @Command
    fun remove(invoke: Invoke) {
        try {
            val alias = invoke.parseArgs(DeviceKeyArgs::class.java).key
            store().deleteEntry(alias)
            check(prefs.edit().remove(alias).commit())
            invoke.resolve()
        } catch (_: Exception) { invoke.reject("Key removal failed") }
    }

    @Command
    fun enroll(invoke: Invoke) = prompt(invoke, true)

    @Command
    fun retrieve(invoke: Invoke) = prompt(invoke, false)

    private fun prompt(invoke: Invoke, enroll: Boolean) {
        owner.runOnUiThread {
            try {
                val args = invoke.parseArgs(DeviceKeyArgs::class.java)
                val alias = args.key
                val cipher = Cipher.getInstance("AES/GCM/NoPadding")
                val input: ByteArray
                if (enroll) {
                    val generator = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore")
                    generator.init(KeyGenParameterSpec.Builder(alias,
                        KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                        .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                        .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                        .setKeySize(256)
                        .setUserAuthenticationRequired(true)
                        .setInvalidatedByBiometricEnrollment(true)
                        .build())
                    cipher.init(Cipher.ENCRYPT_MODE, generator.generateKey())
                    input = requireNotNull(args.value).toByteArray()
                } else {
                    val data = Base64.decode(requireNotNull(prefs.getString(alias, null)), Base64.NO_WRAP)
                    cipher.init(Cipher.DECRYPT_MODE, store().getKey(alias, null) as SecretKey,
                        GCMParameterSpec(128, data, 0, 12))
                    input = data.copyOfRange(12, data.size)
                }
                val callback = object : BiometricPrompt.AuthenticationCallback() {
                    override fun onAuthenticationError(code: Int, message: CharSequence) {
                        input.fill(0)
                        invoke.reject("Device authentication cancelled")
                    }
                    override fun onAuthenticationSucceeded(result: BiometricPrompt.AuthenticationResult) {
                        try {
                            val authenticated = requireNotNull(result.cryptoObject?.cipher)
                            val output = authenticated.doFinal(input)
                            if (enroll) {
                                check(authenticated.iv.size == 12)
                                val blob = Base64.encodeToString(authenticated.iv + output, Base64.NO_WRAP)
                                check(prefs.edit().putString(alias, blob).commit())
                                invoke.resolve()
                            } else {
                                val reply = JSObject()
                                reply.put("value", output.toString(Charsets.UTF_8))
                                output.fill(0)
                                invoke.resolve(reply)
                            }
                        } catch (_: Exception) { invoke.reject("Device key unavailable") }
                        finally { input.fill(0) }
                    }
                }
                val dialog = BiometricPrompt(owner as FragmentActivity, ContextCompat.getMainExecutor(owner), callback)
                val info = BiometricPrompt.PromptInfo.Builder()
                    .setTitle(if (enroll) "Enable biometric unlock for Aegis" else "Unlock Aegis")
                    .setNegativeButtonText("Cancel").build()
                dialog.authenticate(info, BiometricPrompt.CryptoObject(cipher))
            } catch (_: Exception) { invoke.reject("Device key unavailable") }
        }
    }
}
