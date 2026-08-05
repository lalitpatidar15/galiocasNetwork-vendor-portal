import React from "react";
import { useForm } from "react-hook-form";
import { StyleSheet } from "react-native";
import { TextInput } from "react-native-paper";

import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";

import { KeyboardWrapper } from "@/components/screens";
import { Buttons } from "@/components/ui/button";
import { FormInput } from "@/components/ui/form";
import { useDisclosure } from "@/hooks/use-disclosure";
import { registerInputSchema, useRegister } from "@/lib/auth/auth";

export const RegisterForm = () => {
  const { isOpen: passwordVisible, toggle: togglePasswordVisible } = useDisclosure(false);
  const { isOpen: passwordConfirmVisible, toggle: togglePasswordConfirmVisible } = useDisclosure(false);
  const register = useRegister();
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerInputSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      password_confirmation: "",
      organisation_name: "",
      registration_number: "",
      gst_number: "",
    },
    mode: "onChange",
  });

  const onSubmit = handleSubmit((values) => register.mutate(values));

  return (
    <>
      <KeyboardWrapper contentContainerStyle={styles.form}>
        <FormInput control={control} label="Full name" name="name" errors={errors.name?.message} />
        <FormInput control={control} label="Work email" name="email" errors={errors.email?.message} inputMode="email" />
        <FormInput
          control={control}
          label="Organisation name"
          name="organisation_name"
          errors={errors.organisation_name?.message}
        />
        <FormInput
          control={control}
          label="Registration number (optional)"
          name="registration_number"
          errors={errors.registration_number?.message}
          autoCapitalize="characters"
        />
        <FormInput
          control={control}
          label="GST number (optional)"
          name="gst_number"
          errors={errors.gst_number?.message}
          autoCapitalize="characters"
        />
        <FormInput
          control={control}
          label="Password"
          name="password"
          errors={errors.password?.message}
          secureTextEntry={!passwordVisible}
          right={<TextInput.Icon icon={passwordVisible ? "eye" : "eye-off"} onPress={togglePasswordVisible} />}
        />
        <FormInput
          control={control}
          label="Confirm password"
          name="password_confirmation"
          errors={errors.password_confirmation?.message}
          secureTextEntry={!passwordConfirmVisible}
          right={
            <TextInput.Icon icon={passwordConfirmVisible ? "eye" : "eye-off"} onPress={togglePasswordConfirmVisible} />
          }
        />
      </KeyboardWrapper>
      <Buttons
        vertical
        buttons={[
          {
            label: "Create enterprise account",
            mode: "contained",
            onPress: onSubmit,
            disabled: register.isPending,
            loading: register.isPending,
          },
          { label: "Already have an account? Login", onPress: () => router.replace("/login") },
        ]}
        style={styles.buttons}
      />
    </>
  );
};

const styles = StyleSheet.create({
  form: { gap: 16, padding: 16 },
  buttons: { paddingVertical: 8, paddingHorizontal: 16 },
});
