import React from "react";
import { useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import { Text, TextInput } from "react-native-paper";

import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";

import { KeyboardWrapper } from "@/components/screens";
import { Buttons } from "@/components/ui/button";
import { FormInput } from "@/components/ui/form";
import { useDisclosure } from "@/hooks/use-disclosure";
import { loginInputSchema, useLogin } from "@/lib/auth/auth";

export const LoginForm = () => {
  /* ======================================== STATES */
  const { isOpen: passwordVisible, toggle: togglePasswordVisibility } = useDisclosure(false);

  /* ======================================== MUTATIONS */
  const login = useLogin();

  /* ======================================== FORM */
  const defaultValues = {
    email: "",
    password: "",
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginInputSchema),
    defaultValues,
    mode: "onChange",
  });

  /* ======================================== FUNCTIONS */
  const onSubmit = handleSubmit((values) => login.mutate(values));

  /* ======================================== RETURNS */
  return (
    <>
      <View style={styles.hero}>
        <View style={styles.brandMark}>
          <Text variant="headlineSmall" style={styles.brandLetter}>
            F
          </Text>
        </View>
        <Text variant="labelLarge" style={styles.eyebrow}>
          GALIOCAS NETWORK CLIENT
        </Text>
        <Text variant="headlineMedium" style={styles.title}>
          Keep every service visit on track
        </Text>
        <Text variant="bodyLarge" style={styles.subtitle}>
          Create tickets, watch delivery, review evidence, and approve completed work.
        </Text>
      </View>
      <KeyboardWrapper contentContainerStyle={styles.form}>
        <FormInput
          control={control}
          label="Email or phone"
          name="email"
          errors={errors.email?.message}
          autoCapitalize="none"
        />
        <FormInput
          control={control}
          label="Password"
          name="password"
          errors={errors.password?.message}
          secureTextEntry={!passwordVisible}
          right={<TextInput.Icon icon={passwordVisible ? "eye" : "eye-off"} onPress={togglePasswordVisibility} />}
        />
      </KeyboardWrapper>

      <Buttons
        vertical
        buttons={[
          {
            label: "Sign in to service operations",
            mode: "contained",
            onPress: onSubmit,
            disabled: login.isPending,
            loading: login.isPending,
            contentStyle: styles.primaryButton,
          },
          { label: "New enterprise? Create an account", onPress: () => router.replace("/register") },
        ]}
        style={styles.buttons}
      />
    </>
  );
};

const styles = StyleSheet.create({
  hero: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 18 },
  brandMark: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#245AA9",
    marginBottom: 22,
  },
  brandLetter: { color: "#FFFFFF", fontWeight: "800" },
  eyebrow: { color: "#245AA9", letterSpacing: 0.9 },
  title: { color: "#101828", fontWeight: "700", marginTop: 8 },
  subtitle: { color: "#667085", lineHeight: 25, marginTop: 10 },
  form: {
    gap: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  buttons: {
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  primaryButton: { minHeight: 52 },
});
