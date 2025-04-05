import { useEffect, useState } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/store/auth';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Feather from '@expo/vector-icons/Feather';

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (user && isMounted) {
      router.replace('/dashboard');
    }
  }, [user, router, isMounted]);

  return (
    <SafeAreaProvider className="relative">
      <SafeAreaView className="flex-1 bg-[#1c1d21] p-5 justify-center">
        <View className="absolute inset-0 z-[-1] ">
          <Image
            source={{
              uri: 'https://i.pinimg.com/736x/6b/e0/1d/6be01d339078883a55109bab75af176d.jpg',
            }}
            className="w-full h-full"
            resizeMode="cover"
          />
        </View>
        <View className="grow"></View>
        <Text className="text-lg text-gray-300 text-center mb-10 ">
          Automate memberships, track attendance, and streamline your gym's
          workflow. Focus on training while we handle the rest.
        </Text>

        <View className="items-center mb-10">
          <Pressable
            onPress={() => router.push('/login')}
            className="bg-[#f7ca4f] px-6 py-5 rounded-xl flex-row"
          >
            <Text className="text-[#1c1d21] text-2xl font-semibold min-w-[70%]">
              Get Started
            </Text>
            <Text>
              <Feather name="arrow-up-right" size={30} color="black" />
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}
